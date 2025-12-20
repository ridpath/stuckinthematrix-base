
import { Level } from './types';

export const level9: Level = {
  id: 9,
  title: "Stack Buffer Overflow",
  description: "GOAL: The stack is nearly full. If it overflows, the simulation crashes. Redirect the Stack Pointer (ESP) to 0x400.",
  requiredSkill: "Stack/ESP Manipulation",
  objective: (s) => s.esp === '0x00000400',
  hint: "Find the address of the Stack Pointer (ESP) in the ASM/Monitor tool. Patch it to point elsewhere.",
  tutorPersona: "Analyst: The stack grows downward. If it hits the limit, we lose stability. Can you manually move the stack head?",
  memoryLayout: [
    { key: 'esp', label: 'STACK_POINTER', type: 'pointer', offset: 0x100, isStatic: true }
  ],
  initialState: { stack: ['0x10', '0x20', '0x30'], maxStackSize: 5, esp: '0xBFFF0000' },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
