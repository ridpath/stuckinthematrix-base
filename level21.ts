
import { Level } from './types';

export const level21: Level = {
  id: 21,
  title: "Cryptography: The Sphinx's Riddle",
  description: "The gate is locked by a mathematical riddle. The key must satisfy: `KEY ^ 0x41 == 0x13`. Find the value of `KEY`.",
  requiredSkill: "Constraint Solving (XOR)",
  objective: (s) => (s.xorKey || 0) === 0x52, // 0x52 ^ 0x41 = 0x13
  hint: "XOR is a reversible operation. If A ^ B = C, then C ^ B = A. Calculate 0x13 ^ 0x41 to find the Key.",
  tutorPersona: "The Sphinx: I speak in logic. I am the mirror. If you mask your face with 0x41, you look like 0x13. Who are you?",
  memoryLayout: [
    { key: 'xorKey', label: 'INPUT_KEY', type: 'byte', offset: 0x400 }
  ],
  initialState: { xorKey: 0 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
