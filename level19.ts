
import { Level } from './types';

export const level19: Level = {
  id: 19,
  title: "Control Flow: The Switch",
  description: "A Switch-Case statement controls the elevator. Compilers implement switch statements using Jump Tables - arrays of function addresses. Case 2 (Floor 2) points to a crash address (0xDEADBEEF). Patch the table entry for Index 2 to point to valid handler (0x401000).",
  requiredSkill: "Pointer Table Repair",
  objective: (s) => s.jumpTableCorrupted === false,
  hint: "Open [ExploitWorkshop > Pointer] to visualize pointer concepts. The jump table is an array of addresses. Entry #2 is corrupted. Set score to 0x401000 (decimal: 4198400) to repair it.",
  tutorPersona: "Observer: The system tries to decide where to go, but the map is torn. Case 2 leads to the void (crash). Stitch the map back together by writing the correct handler address.",
  memoryLayout: [
    { key: 'pointerChainBase', label: 'JMP_TABLE_BASE', type: 'pointer', offset: 0x200 },
    { key: 'score', label: 'TABLE_ENTRY_2', type: 'int', offset: 0x50 }
  ],
  initialState: { jumpTableCorrupted: true, score: 0 },
  update: (s) => {
      if (s.score === 0x401000) return { jumpTableCorrupted: false };
      return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
