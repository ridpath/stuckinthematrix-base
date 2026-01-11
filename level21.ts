
import { Level } from './types';

export const level21: Level = {
  id: 21,
  title: "Cryptography: The Sphinx's Riddle",
  description: "The gate is locked by a cryptographic constraint. The key must satisfy: `KEY ^ 0x41 == 0x13`. XOR is reversible - use this property to solve for KEY.",
  requiredSkill: "Constraint Solving (XOR)",
  objective: (s) => (s.xorKey || 0) === 0x52,
  hint: "XOR is a reversible operation. If A ^ B = C, then C ^ B = A. Therefore: 0x13 ^ 0x41 = KEY. Calculate the result and set xorKey to that value (0x52 / decimal 82).",
  tutorPersona: "The Sphinx: I speak in logic. I am the mirror cipher. If you mask your true face with 0x41, you appear as 0x13. Who are you beneath the mask?",
  memoryLayout: [
    { key: 'xorKey', label: 'INPUT_KEY', type: 'byte', offset: 0x400 }
  ],
  initialState: { xorKey: 0 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
