
import { Level } from './types';

export const level43: Level = {
  id: 43,
  title: "Full RELRO: The Immutable Law",
  description: "The Global Offset Table (GOT) is read-only. You cannot hijack library functions directly. You must target the hooks (`__malloc_hook`) which remain mutable.",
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
