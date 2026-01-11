
import { Level } from './types';

export const level37: Level = {
  id: 37,
  title: "ROP Chain: The Weaver",
  description: "Return-Oriented Programming (ROP) chain construction. When NX is enabled and libraries have ASLR, you cannot execute injected code or use hardcoded addresses. ROP uses short instruction sequences (gadgets) ending in RET, found in existing code. By controlling the stack, you chain gadgets together: each RET jumps to the next gadget address on the stack. This creates arbitrary computation from existing instructions. Build a chain of 3+ gadgets from the gadgetDatabase (pop eax; ret, mov [ebx], eax; ret, pop ebx; ret). Each gadget performs one operation, then returns to your next gadget. Real ROP chains can invoke system calls, spawn shells, or disable DEP. Use ExploitWorkshop > Pointer tab to analyze gadget addresses.",
  requiredSkill: "ROP Chaining",
  objective: (s) => s.activeROPChain.length >= 3,
  hint: "Action (Gadget) leads to Result (Register) leads to Action. Create a chain of causality that ends with `execve`.",
  tutorPersona: "The Weaver: You are not the creator of the thread, but you are the weaver of the tapestry. Pull the loose ends (Gadgets) together.",
  memoryLayout: [],
  initialState: { activeROPChain: [], gadgetDatabase: [
    { address: '0x080483aa', instruction: 'pop eax; ret', type: 'pop' },
    { address: '0x08048410', instruction: 'mov [ebx], eax; ret', type: 'mov' },
    { address: '0x080483b1', instruction: 'pop ebx; ret', type: 'pop' }
  ] },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
