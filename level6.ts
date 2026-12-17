
import { Level } from './types';

export const level6: Level = {
  id: 6,
  title: "Code Patching: The NOP Patch",
  description: "A conditional branch guards the security check. The patch state is stored in OPCODE_OVERWRITE (isNopEnabled, boolean) at offset 0x08. Patch the flag so the branch is neutralised and walk to the exit portal. Symbols: OPCODE_OVERWRITE (isNopEnabled, bool).",
  requiredSkill: "Binary Patching & NOP Patch Technique",
  objective: (s) => s.isNopEnabled === true,
  hint: "A decision in code can be removed by changing a single byte. Find the patch flag that tells the validation routine whether the branch still matters.",
  tutorPersona: "NisargDaemon: You cannot change the rule, but you can silence the enforcer. At address 0x0040100E, the code says 'JE 0x00401015' - Jump if Equal to the lock routine. You could satisfy the condition... or you could replace the instruction with NOPs. In this simulator the patch is a one-byte flag: the branch is treated as neutralised. On a real x86 binary you would overwrite the branch with NOPs (0x90) and the CPU would slide past the check. The Hex Editor surfaces that branch flag as OPCODE_OVERWRITE at +0x08: set it and the branch is patched out. This is the NOP patch. This is the bypass.",
  memoryLayout: [{ key: 'isNopEnabled', label: 'OPCODE_OVERWRITE', type: 'bool', offset: 0x08 }],
  initialState: { isNopEnabled: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
