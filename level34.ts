
import { Level } from './types';

export const level34: Level = {
  id: 34,
  title: "Ret2Libc: The Collective Unconscious",
  description: "Return-to-libc attack bypassing NX protection. The NX bit is enabled, preventing execution of stack/heap memory. You cannot inject shellcode. Instead, leverage existing code in loaded libraries (libc.so). The C standard library contains powerful functions like system(), which spawns a shell. By controlling the stack layout, redirect execution to system() at address 0xB7E19000 (LIBC_BASE + offset). This is a precursor to full ROP chains. Build your activeROPChain to include this address. Real exploits would also control arguments (e.g., system('/bin/sh')). Use MemoryScanner to locate library functions.",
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
