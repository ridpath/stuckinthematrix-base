
import { Level } from './types';

export const level42: Level = {
  id: 42,
  title: "Stack Pivot: The Shift",
  description: "The stack is too small for your ROP chain. You must move the stack pointer (ESP) to the Heap, where you have space. Pivot the universe.",
  requiredSkill: "Stack Pivoting",
  objective: (s) => s.esp.startsWith('0x005'), // Heap range
  hint: "Use `XCHG EAX, ESP`. If you control EAX, and you swap it with the Stack Pointer, you have moved the ground beneath your feet.",
  tutorPersona: "The Architect: When the room is too small, do not shrink the furniture. Move the room. Pivot the foundation.",
  memoryLayout: [
    { key: 'esp', label: 'STACK_PTR', type: 'pointer', offset: 0x0 }
  ],
  initialState: { esp: '0xBFFF0000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
