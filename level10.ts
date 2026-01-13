
import { Level } from './types';

export const level10: Level = {
  id: 10,
  title: "Heap Exhaustion: Manual Memory Liberation",
  description: "Three memory blocks float in the heap - allocated but never freed. In C/C++, every malloc() requires a free(). In Rust, every Box::new() must be dropped. In manual memory management, forgetting to free creates leaks - RAM fills until the system crashes (OOM: Out Of Memory). You see three allocations: 64 bytes, 128 bytes, 256 bytes. Total: 448 bytes of orphaned memory. The heap grows until there's no room left. Real-world: memory leaks crash servers after days of uptime, slow down browsers with 50+ tabs, cause mobile apps to be killed by the OS. Valgrind detects these. AddressSanitizer catches them. But here, you ARE the garbage collector. Your task: manually free all heap allocations. Set the heap array to empty. Not by calling free() - by directly manipulating the heap table in memory. This is how memory debuggers work, how game trainers unlock 'infinite resources', how exploit developers hijack heap metadata. Tools: Memory Scanner (search for 'heap' array), Hex Editor (modify heap table structure).",
  requiredSkill: "Manual Memory Management & Heap Manipulation",
  objective: (s) => s.heap.length === 0,
  hint: "The heap holds objects. Objects are data structures - arrays, in this case. An empty array means no allocations. Zero length means freedom. Find the heap. Empty it. Make it [].",
  tutorPersona: "The Janitor: Memory is not infinite. Every allocation is a debt. Every malloc() is a promise to free(). The system does not forget. But you can make it forget. Empty the heap. Not by asking permission - by rewriting the ledger itself. The allocations exist only because the heap table says they exist. Change the table. Change reality.",
  memoryLayout: [
    { key: 'heap', label: 'HEAP_ALLOCATIONS', type: 'array', offset: 0x200 }
  ],
  initialState: { heap: [{id: 1, size: 64}, {id: 2, size: 128}, {id: 3, size: 256}] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
