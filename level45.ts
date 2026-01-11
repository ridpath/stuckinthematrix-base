
import { Level } from './types';

export const level45: Level = {
  id: 45,
  title: "Ascension: Tat Tvam Asi",
  description: "Final mastery challenge combining all Phase V exploitation techniques. This level requires synthesizing everything learned: information disclosure (leak libc base), canary bypass (preserve stack cookies), ROP chain construction (6+ gadgets), control flow hijacking (redirect EIP), and privilege escalation (admin access). Your payload must contain 'LEAK' (demonstrating info disclosure) and 'CANARY' (demonstrating bypass), activeROPChain must have 6+ gadgets, and you must achieve isAdmin=true, libcBase≠'00000000', eip='0xDEADBEEF'. This simulates a full exploitation chain: leak → bypass mitigation → build ROP → achieve code execution. Real-world exploits follow this pattern. Use all tools: MemoryScanner, ExploitWorkshop, ScriptTerminal to orchestrate the complete attack.",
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
