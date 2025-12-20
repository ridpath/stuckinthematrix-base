
import { Level } from './types';

export const level16: Level = {
  id: 16,
  title: "Assembly: The Ghost in the Shell",
  description: "Instruction `0x0040100E` contains `JZ (0x74)` which jumps to 'Access Denied'. Patch this byte to `NOP (0x90)` to slide through the check.",
  requiredSkill: "ASM Control Flow",
  objective: (s) => s.doorLocked === false,
  hint: "In ASM view, find the 'Jump If Zero'. If you replace it with 'No Operation' (NOP), the CPU just continues to the next line (Unlock).",
  tutorPersona: "Analyst: The Sentinel looks at your ID. If it's fake, it jumps to 'Arrest'. If you erase the 'Jump' command from its brain, it forgets to arrest you.",
  memoryLayout: [
    { key: 'doorLocked', label: 'JMP_CONDITION', type: 'bool', offset: 0x20 }
  ],
  initialState: { doorLocked: true, isNopEnabled: false },
  // If the player NOPs the instruction, we unlock the door
  update: (s) => ({ doorLocked: !s.isNopEnabled }),
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
