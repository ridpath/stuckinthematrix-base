
import { Level } from './types';

export const level6: Level = {
  id: 6,
  title: "Logic Nullification (NOP)",
  description: "The code at 0x03 checks a key. Patch it to skip the lock check (NOP the JZ instruction).",
  requiredSkill: "ASM Patching",
  objective: (s) => s.isNopEnabled === true,
  hint: "Switch to [ASM] tab. Replace 'JZ 0x0A' with 'NOP'.",
  tutorPersona: "Sometimes you don't change data; you change the law. NOPing (0x90) tells the CPU to 'do nothing'. Bypass the security check by making it disappear.",
  memoryLayout: [{ key: 'isNopEnabled', label: 'ASM_BYPASS', type: 'bool', offset: 0x08 }],
  initialState: { isNopEnabled: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
