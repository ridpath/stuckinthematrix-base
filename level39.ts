
import { Level } from './types';

export const level39: Level = {
  id: 39,
  title: "Double Free: The Doppler Effect",
  description: "Double free vulnerability exploiting heap metadata corruption. The glibc fastbin allocator maintains linked lists of freed chunks. If you free the same chunk twice, you corrupt the freelist: free(A), free(B), free(A). The allocator now believes chunk A is in the list twice. Subsequent allocations can return the same chunk multiple times, creating overlapping allocations. This enables heap metadata overwrites, arbitrary writes, or heap layout manipulation. Set payload to 'A->B->A' pattern AND enable scriptRunning to trigger the double free condition (score=2). Real exploits chain this with heap overwrites to control malloc returns. Use ScriptTerminal to automate the free sequence.",
  requiredSkill: "Heap Corruption",
  objective: (s) => s.score === 2, // 2 pointers to same chunk
  hint: "Free A. Free B. Free A. The system is confused. It gives you 'A' again. Now 'A' is both free and allocated. Paradox.",
  tutorPersona: "The Twin: One becomes two. Two becomes one. When you control the definition of 'Available', you control the supply.",
  memoryLayout: [],
  initialState: { score: 0 },
  update: (s) => {
     // Simulating double free logic via simple state checks in script
     if (s.scriptRunning && s.payload.includes("A->B->A")) return { score: 2 };
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
