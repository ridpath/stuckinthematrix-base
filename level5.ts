
import { Level } from './types';

export const level5: Level = {
  id: 5,
  title: "Social Engineering: Identity Spoofing",
  description: "The authentication system reads your USER_ID_STR from memory. Current value: 'GUEST' (5 characters). Required: 'TRINITY' (7 characters). This requires direct byte manipulation in the Hex Editor. Strings are stored as sequential ASCII bytes. You must overwrite the existing characters byte-by-byte: G->T, U->R, E->I, S->N, T->I, then append T, Y.",
  requiredSkill: "String Manipulation & ASCII Hex Editing",
  objective: (s) => s.inventory[0] === 'TRINITY',
  hint: "1. Open Hex Editor. 2. Find USER_ID_STR at offset 100 (0x64). 3. Current bytes: 47 55 45 53 54 (GUEST in hex). 4. Overwrite with: 54 52 49 4E 49 54 59 (TRINITY). ASCII reference: T=0x54, R=0x52, I=0x49, N=0x4E, Y=0x59. Edit each byte individually or use string mode if available.",
  tutorPersona: "Trinity: They know my name. But they don't know my face. In the Matrix, identity is just a string at offset 0x64. Five bytes say 'GUEST'. Seven bytes say 'TRINITY'. Overwrite the memory. Wear my name like a mask. The system will recognize you as me.",
  memoryLayout: [{ key: 'inventory', label: 'USER_ID_STR', type: 'string', offset: 100 }],
  initialState: { inventory: ['GUEST'] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
