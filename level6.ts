
import { Level } from './types';

export const level6: Level = {
  id: 6,
  title: "Code Injection: The Null Operator",
  description: "The code executes 'JZ (Jump If Zero) to Lock'. If you replace the instruction with NOP (No Operation), the check never happens.",
  requiredSkill: "ASM Patching (NOP)",
  objective: (s) => s.isNopEnabled === true,
  hint: "0x90 is the opcode for NOP. It tells the CPU to sleep for one cycle. Replace the police officer with a mannequin.",
  tutorPersona: "Morpheus: You cannot change the rule, but you can silence the enforcer. Replace the 'Check' with 'Nothing'.",
  memoryLayout: [{ key: 'isNopEnabled', label: 'OPCODE_OVERWRITE', type: 'bool', offset: 0x08 }],
  initialState: { isNopEnabled: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
