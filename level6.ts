
import { Level } from './types';

export const level6: Level = {
  id: 6,
  title: "Code Injection: The Null Operator",
  description: "ASSEMBLY PATCHING: The program contains a security check instruction: 'JZ (Jump if Zero)' - if a condition is met, execution jumps to LOCK routine. You cannot change the condition, but you can replace the instruction itself. NOP (0x90) = No Operation. It does nothing for one CPU cycle. Replace the JZ instruction with NOP, and the jump never happens. The lock routine never executes.",
  requiredSkill: "ASM Patching & NOP Sled Technique",
  objective: (s) => s.isNopEnabled === true,
  hint: "1. Open Hex Editor or Memory Scanner. 2. Find OPCODE_OVERWRITE at offset 0x08. 3. Current value: 0 (JZ instruction active). 4. Change to: 1 (NOP patch enabled). In real reverse engineering, you would find the JZ opcode (0x74 or 0x75) and overwrite with 0x90 (NOP). This simulation abstracts that - just flip the flag to enable NOP.",
  tutorPersona: "Morpheus: You cannot change the rule, but you can silence the enforcer. The code says 'IF admin == false, JUMP to lock'. You could become admin... or you could erase the IF. Replace the judgment with emptiness. 0x90 is the sound of one instruction not executing. The CPU will NOP past the security check.",
  memoryLayout: [{ key: 'isNopEnabled', label: 'OPCODE_OVERWRITE', type: 'bool', offset: 0x08 }],
  initialState: { isNopEnabled: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
