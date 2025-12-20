
import { Level } from './types';

export const level37: Level = {
  id: 37,
  title: "ROP Chain: The Weaver",
  description: "You cannot execute code. You can only jump. Jump to a `POP EAX; RET` gadget, then a `POP EBX; RET` gadget. Stitch the dead code into a living monster.",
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
