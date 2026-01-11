
import { Level } from './types';

export const level28: Level = {
  id: 28,
  title: "ASLR: Relative Truth",
  description: "Address Space Layout Randomization (ASLR) enabled. Modern operating systems randomize base addresses of executables, libraries, stack, and heap on each launch. Hardcoded addresses (0x400000) become invalid. Only relative offsets remain constant: Target_Address = Base_Address + Static_Offset. Use MemoryScanner to locate the randomized SOURCE_BASE, then calculate offsets. This technique is essential for exploit development on modern systems with DEP/ASLR.",
  requiredSkill: "Pointer Offsets",
  objective: (s) => s.pointerChainBase !== '000000', 
  hint: "You cannot hardcode addresses. Formula: Target = Base + Offset. Use MemoryScanner to find SOURCE_BASE (pointer), modify it to demonstrate base-relative addressing.",
  tutorPersona: "Nisargadatta: 'I am' is the only constant. The world (Memory) moves around 'I am'. Do not chase the world. Stand at the Base, and measure the distance to the thought.",
  memoryLayout: [
    { key: 'pointerChainBase', label: 'SOURCE_BASE', type: 'pointer', offset: 0x0 }
  ],
  initialState: { pointerChainBase: '123456' },
  update: (s) => {
    // Simulate ASLR shifting
    if (Math.random() > 0.95) {
      return { 
        baseAddress: (0x400000 + Math.floor(Math.random() * 0xFFFFF)).toString(16).toUpperCase()
      };
    }
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
