
import { Level } from './types';

export const level42: Level = {
  id: 42,
  title: "Stack Pivot: The Shift",
  description: "Stack pivoting technique for large ROP chains. When exploiting with ROP, you need stack space to store your gadget chain. If the vulnerable buffer is small, there's insufficient stack space. Stack pivoting solves this by redirecting the stack pointer (ESP/RSP) to a larger controlled region (heap, BSS, etc.). Use gadgets like XCHG EAX, ESP or MOV ESP, EAX to swap ESP with a heap address. Once pivoted, your ROP chain executes from the new location. Set ESP to heap range (0x005xxxxx) to demonstrate the pivot. Real exploits first leak a heap address, then pivot to it. Use ExploitWorkshop > Debugger to visualize ESP changes.",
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
