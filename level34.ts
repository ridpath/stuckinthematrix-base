
import { Level } from './types';

export const level34: Level = {
  id: 34,
  title: "Ret2Libc: The Collective Unconscious",
  description: "NX Bit is enabled. You cannot write new code. You must use the code that already exists in the system's memory (Libc). Jump to `system()`.",
  requiredSkill: "ROP / Ret2Libc",
  objective: (s) => s.activeROPChain.includes('0xB7E19000'), // System address
  hint: "If you cannot speak, use the words of others. The function `system` is already loaded. Find it. Call it.",
  tutorPersona: "The Librarian: The book is already written. You cannot add pages. You can only rearrange the chapters. Jump to the chapter named 'system'.",
  memoryLayout: [
    { key: 'libcBase', label: 'LIBC_BASE', type: 'pointer', offset: 0x0, isStatic: true }
  ],
  initialState: { libcBase: '0xB7E00000', activeROPChain: [] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
