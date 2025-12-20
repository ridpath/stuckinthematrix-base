
import { Level } from './types';

export const level10: Level = {
  id: 10,
  title: "Memory Leak: Garbage Collection",
  description: "The Heap is full of unreferenced objects (Memory Leak). The system is choking. Manually 'Free' the memory blocks to clear the path.",
  requiredSkill: "Heap Management",
  objective: (s) => s.heap.length === 0,
  hint: "Active allocations take up space. In C++, you must `free()` what you `malloc()`. Clear the array.",
  tutorPersona: "The Trainman: You bring baggage into the station, but you never take it out. The station is full. Clear the trash.",
  memoryLayout: [
    { key: 'baseAddress', label: 'HEAP_TABLE_BASE', type: 'pointer', offset: 0x200, isStatic: true }
  ],
  initialState: { heap: [{id: 1, size: 64}, {id: 2, size: 128}, {id: 3, size: 256}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
