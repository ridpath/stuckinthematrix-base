
import { Level } from './types';

export const level19: Level = {
  id: 19,
  title: "Control Flow: The Switch",
  description: "A Switch-Case statement controls the elevator. Case 2 (Floor 2) points to a crash address. Patch the Jump Table entry for Index 2 to point to the valid handler (0x401000).",
  requiredSkill: "Pointer Table Repair",
  objective: (s) => s.jumpTableCorrupted === false,
  hint: "The Code decides where to jump based on a table of addresses. Address #2 is broken. Replace it with the address from #0.",
  tutorPersona: "Observer: The system tries to decide where to go, but the map is torn. Case 2 leads to the void. Stitch the map back together.",
  memoryLayout: [
    { key: 'pointerChainBase', label: 'JMP_TABLE_BASE', type: 'pointer', offset: 0x200 }
  ],
  initialState: { jumpTableCorrupted: true },
  update: (s) => {
      // Simulate repair check: if player patches the "pointer" (simulated by score/health vars in this engine), fix corruption
      if (s.score === 0x401000) return { jumpTableCorrupted: false };
      return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
