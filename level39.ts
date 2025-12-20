
import { Level } from './types';

export const level39: Level = {
  id: 39,
  title: "Double Free: The Doppler Effect",
  description: "Trick the allocator (Fastbin) into thinking a chunk is free when it is already free. It will return the same pointer twice. You now hold two keys to one room.",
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
