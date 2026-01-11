
import { Level } from './types';

export const level18: Level = {
  id: 18,
  title: "Code Injection: The Trampoline",
  description: "The function at `0x00401000` is only 5 bytes - too small for your full payload. Solution: Write a `JMP` instruction to redirect execution to heap space, execute your payload there, then jump back. Check [ExploitWorkshop > Payload] for trampoline concepts.",
  requiredSkill: "Trampoline Hooking",
  objective: (s) => s.isAdmin === true,
  hint: "Trampoline technique: Original function too small -> Write JMP to heap -> Execute your code in heap -> JMP back. Set isAdmin to true to simulate successful privilege escalation via trampoline.",
  tutorPersona: "Analyst: We can't just overwrite the function; it's too small. Write a 'Trampoline' - a detour jump to empty heap space. Do your business there (set admin flag), then jump back to normal flow.",
  memoryLayout: [
    { key: 'isAdmin', label: 'AUTH_CHECK', type: 'bool', offset: 0x100 }
  ],
  initialState: { isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
