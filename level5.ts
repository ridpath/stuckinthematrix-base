
import { Level } from './types';

export const level5: Level = {
  id: 5,
  title: "Social Engineering: Identity Spoofing",
  description: "The system identifies you as 'GUEST'. It demands 'TRINITY'. Overwrite your identity string in the Hex Editor.",
  requiredSkill: "String Editing",
  objective: (s) => s.inventory[0] === 'TRINITY',
  hint: "Strings are sequences of bytes. Find 'G' (0x47) 'U' (0x55)... and overwrite with 'T' 'R' 'I' 'N' 'I' 'T' 'Y'.",
  tutorPersona: "Trinity: They know my name. But they don't know my face. Wear my name like a mask.",
  memoryLayout: [{ key: 'inventory', label: 'USER_ID_STR', type: 'string', offset: 100 }],
  initialState: { inventory: ['GUEST'] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
