
import { Level } from './types';

export const level43: Level = {
  id: 43,
  title: "Full RELRO: The Immutable Law",
  description: "Bypassing Full RELRO via hook overwrites. RELRO (Relocation Read-Only) is a mitigation that makes the Global Offset Table (GOT) read-only after program initialization, preventing GOT overwrites. However, glibc malloc/free hooks (__malloc_hook, __free_hook, __realloc_hook) remain writable for debugging purposes. By overwriting these hooks with attacker-controlled addresses, you can hijack execution flow when malloc/free is called. Set payload to 'MALLOC_HOOK' AND heap[0] to 'HOOKED' to demonstrate hook overwrite. Real exploits use heap overflows or use-after-free to corrupt hook pointers. Use MemoryEditor to modify hook addresses.",
  requiredSkill: "Hook Overwriting",
  objective: (s) => s.heap[0] === 'HOOKED',
  hint: "The front door is welded shut (Read-Only). But the service entrance (Hooks) is still open. Write to `__free_hook`, then trigger a free.",
  tutorPersona: "The Lawyer: The law is written in stone, but the application of the law is flexible. Change the executioner (Hook), not the judge.",
  memoryLayout: [],
  initialState: { relroLevel: 'FULL', heap: [] },
  update: (s) => {
    if (s.payload.includes("MALLOC_HOOK")) return { heap: ['HOOKED'] };
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
