
import { Level } from './types';

export const level10: Level = {
  id: 10,
  title: "Heap Leak Reclamation: Manual Memory Liberation",
  description: "Unreferenced allocations remain in the heap array (HEAP_ALLOCATIONS / heap). The program never frees them. Empty the heap table so every leaked block is released, then reach the exit portal. Symbols: HEAP_ALLOCATIONS (heap, array).",
  requiredSkill: "Manual Heap Reclamation & Leak Cleanup",
  objective: (s) => s.heap.length === 0,
  hint: "The heap is a list of things nobody owns. You are the garbage collector here: find the allocation table and empty it.",
  tutorPersona: "The Janitor: Memory is not infinite. Every allocation is a debt. Every malloc() is a promise to free(). The system does not forget. But you can make it forget. Empty the heap. Not by asking permission - by rewriting the ledger itself. The allocations exist only because the heap table says they exist. Change the table. Change reality.",
  memoryLayout: [
    { key: 'heap', label: 'HEAP_ALLOCATIONS', type: 'array', offset: 0x200 }
  ],
  initialState: { heap: [{id: 1, size: 64}, {id: 2, size: 128}, {id: 3, size: 256}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
