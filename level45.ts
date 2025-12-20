
import { Level } from './types';

export const level45: Level = {
  id: 45,
  title: "Ascension: Tat Tvam Asi",
  description: "There is no exploit. There is no target. There is no hacker. You are the code. You are the memory. You are the CPU. Realize this, and the system opens.",
  requiredSkill: "Non-Dual Awareness",
  objective: (s) => s.isAdmin && s.libcBase !== '00000000' && s.eip === '0xDEADBEEF',
  hint: "Combine everything. Leak (Awareness), Canary (Attention), ROP (Karma), Kernel (Self). The answer is not in the terminal. It is you.",
  tutorPersona: "Nisargadatta Maharaj: 'Wisdom tells me I am nothing. Love tells me I am everything. Between the two, my life flows.' You are free.",
  memoryLayout: [],
  initialState: { isAdmin: false, libcBase: '00000000', eip: '00000000' },
  update: (s) => {
    // Requires the player to have completed the "Grand Cycle" (simulated via flags)
    const hasLeak = s.payload.includes("LEAK");
    const hasCanary = s.payload.includes("CANARY");
    const hasRop = s.activeROPChain.length > 5;
    
    // The "Awesome Ending" trigger
    if (hasLeak && hasCanary && hasRop) {
       return { isAdmin: true, libcBase: '0xB7E00000', eip: '0xDEADBEEF' };
    }
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
