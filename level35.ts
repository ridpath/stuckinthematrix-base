
import { Level } from './types';

export const level35: Level = {
  id: 35,
  title: "Info Leak: The Glimpse",
  description: "ASLR is active. The library shifts in the void. You cannot hit a target you cannot see. Use a format string leak to find the address of `printf` and calculate the base.",
  requiredSkill: "Memory Disclosure",
  objective: (s) => s.libcBase !== '00000000',
  hint: "The world is shifting fog. But if you see a lighthouse (printf), you know where the shore (Base) is. `Base = Address_of_Printf - Offset_of_Printf`.",
  tutorPersona: "The Navigator: Everything is moving. To stand still is to be lost. Find one fixed point, and the universe aligns around it.",
  memoryLayout: [
    { key: 'libcBase', label: 'CALCULATED_BASE', type: 'pointer', offset: 0x10 }
  ],
  initialState: { libcBase: '00000000' },
  update: (s) => {
    // Simulating the user inputting the correct base after "leaking" it via monitor
    // In a real scenario, they'd calculate this. Here, we check if they updated the state variable.
    if (s.payload.includes("0xB7E00000")) return { libcBase: '0xB7E00000' };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
