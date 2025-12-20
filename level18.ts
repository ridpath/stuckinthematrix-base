
import { Level } from './types';

export const level18: Level = {
  id: 18,
  title: "Code Injection: The Trampoline",
  description: "The function at `0x00401000` is too small for your payload. Write a `JMP` instruction to your custom heap allocation, execute your payload there, and jump back.",
  requiredSkill: "Trampoline Hooking",
  objective: (s) => s.isAdmin === true,
  hint: "Not enough room to write the hack here. Detour the traffic to an empty lot, change the cargo, and send it back to the highway.",
  tutorPersona: "Analyst: We can't just overwrite the function; it's too small. Write a 'Trampoline' jump to open space, do your business, then jump back.",
  memoryLayout: [
    { key: 'isAdmin', label: 'AUTH_CHECK', type: 'bool', offset: 0x100 }
  ],
  initialState: { isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
