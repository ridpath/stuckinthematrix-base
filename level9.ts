
import { Level } from './types';

export const level9: Level = {
  id: 9,
  title: "Stack Pointer Manipulation: Forgetting the Past",
  description: "The stack pointer ESP (STACK_POINTER, static pointer) sits deep in an unwinding call stack. Move it to the origin boundary the objective describes so the stack is rewound, then reach the exit portal. The Memory Scanner parses pointer input as hexadecimal. Symbols: STACK_POINTER (esp, pointer, static).",
  requiredSkill: "Stack Pointer Manipulation & Control Flow Hijacking",
  objective: (s) => {
    // The Scanner stores a pointer as bare lowercase hex (e.g. "400"), so compare
    // numerically like the other pointer levels (23/25) instead of against a padded literal.
    const espNum = typeof s.esp === 'string' ? parseInt((s.esp as string).replace(/^0x/i, ''), 16) : Number(s.esp);
    return espNum === 0x400;
  },
  hint: "The stack pointer is a boundary marker, not data. Decide what address represents the beginning of memory and put the pointer there.",
  tutorPersona: "The Architect: Time is not linear in the stack - it's a pointer. The past exists only because ESP points below it. Move ESP back to the memory origin (0x400), and function calls vanish. They were never called. The program forgets its own history. This is how exploits hijack execution - by rewriting where 'now' is. Change the pointer. Change causality itself.",
  memoryLayout: [
    { key: 'esp', label: 'STACK_POINTER', type: 'pointer', offset: 0x100, isStatic: true }
  ],
  initialState: { stack: ['0x10', '0x20', '0x30'], maxStackSize: 5, esp: '0xBFFF0000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
