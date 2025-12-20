
import { Level } from './types';

export const level28: Level = {
  id: 28,
  title: "ASLR: Relative Truth",
  description: "Address Space Layout Randomization (ASLR) shifts the world every time you blink. Absolute coordinates are lies. Only the relative distance (Offset) between the Base (You) and the Target (Reality) is true.",
  requiredSkill: "Pointer Offsets",
  objective: (s) => s.pointerChainBase !== '000000', 
  hint: "You cannot say 'I am at 0x100'. You can only say 'I am 0x20 steps from the Base'. Find the Base, apply the Offset.",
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
