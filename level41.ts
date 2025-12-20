
import { Level } from './types';

export const level41: Level = {
  id: 41,
  title: "Format String: The Spoken Word",
  description: "The program prints your input without checking it. Use `%n` to write the number of characters printed so far to a memory address.",
  requiredSkill: "Arbitrary Write",
  objective: (s) => s.payload.includes('%n') && s.isAdmin,
  hint: "To read is `%x`. To write is `%n`. By controlling how much you speak (padding), you control what is written to the soul of the program.",
  tutorPersona: "The Orator: Words have power. Do not just speak to be heard. Speak to change the listener. Use `%n` to rewrite the listener's memory.",
  memoryLayout: [
    { key: 'isAdmin', label: 'TARGET_VAR', type: 'bool', offset: 0x50 }
  ],
  initialState: { payload: "", isAdmin: false },
  update: (s) => {
    if (s.payload.includes('%n') && s.payload.length > 10) return { isAdmin: true };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
