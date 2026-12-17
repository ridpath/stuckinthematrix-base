
import { Level } from './types';

export const level8: Level = {
  id: 8,
  title: "Array Sorting: Memory Organization",
  description: "Three memory blocks hold the values 5, 2 and 8 out of order. Read MEM_BLOCK_A, MEM_BLOCK_B and MEM_BLOCK_C (sortValue1–3) and rearrange the three supplied values into strictly ascending order (smallest, then middle, then largest), then reach the exit portal. Symbols: MEM_BLOCK_A, MEM_BLOCK_B, MEM_BLOCK_C (int).",
  requiredSkill: "Array Sorting & Data Structure Manipulation",
  objective: (s) => s.sortValue1 === 2 && s.sortValue2 === 5 && s.sortValue3 === 8,
  hint: "Do not type a formula. Rearrange the three supplied values 5, 2 and 8 by comparing neighbours until the smallest sits first, the middle second, and the largest last.",
  tutorPersona: "The Oracle: You do not need an algorithm. The answer is already there, hidden in the disorder. Look at the three values. What is the natural sequence? The smallest, then the middle, then the largest. Chaos transformed to order. This is all sorting has ever been - finding what belongs where, and putting it there. The data knows its place. You simply... remind it.",
  memoryLayout: [
    { key: 'sortValue1', label: 'MEM_BLOCK_A', type: 'int', offset: 0xA0 },
    { key: 'sortValue2', label: 'MEM_BLOCK_B', type: 'int', offset: 0xA4 },
    { key: 'sortValue3', label: 'MEM_BLOCK_C', type: 'int', offset: 0xA8 }
  ],
  initialState: { sortValue1: 5, sortValue2: 2, sortValue3: 8 },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }
  ],
  hazards: []
};
