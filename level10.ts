
import { Level } from './types';

export const level10: Level = {
  id: 10,
  title: "Heap Fragmentation",
  description: "GOAL: Allocate a 1024-byte block. Currently, the heap is too fragmented. Manually free the middle blocks (keys 1-3).",
  requiredSkill: "Heap/Malloc Logic",
  objective: (s) => s.heap.length === 0,
  hint: "Switch to [Scripting]. Run 'heap.free_all()' or manually zero out the allocation table in Hex.",
  tutorPersona: "Tinkerer: You're creating leaks. Every block you don't free remains as noise in the system. Clear the table.",
  memoryLayout: [
    { key: 'baseAddress', label: 'HEAP_BASE', type: 'pointer', offset: 0x200, isStatic: true }
  ],
  initialState: { heap: [{id: 1, size: 64}, {id: 2, size: 128}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
