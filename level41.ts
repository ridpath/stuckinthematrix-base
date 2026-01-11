
import { Level } from './types';

export const level41: Level = {
  id: 41,
  title: "Format String: The Spoken Word",
  description: "Format string vulnerability for arbitrary memory writes. When printf(user_input) is called without a format specifier, the user controls the format string. Format specifiers like %x read from the stack, %s dereferences pointers, and %n writes the number of bytes printed so far to a memory address. By crafting a payload with %n and controlling padding, you can write arbitrary values to arbitrary addresses. Here, use %n to write to the isAdmin flag. Real exploits leak addresses with %x, then use %n for writes. Payload must contain '%n' and be >10 bytes to demonstrate technique. Use HexEditor to craft precise format strings.",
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
