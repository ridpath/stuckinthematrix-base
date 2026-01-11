
import { Level } from './types';

export const level16: Level = {
  id: 16,
  title: "Assembly: The Ghost in the Shell",
  description: "Instruction at `0x0040100E` contains `JZ (0x74)` - Jump if Zero - which jumps to 'Access Denied'. Open [ExploitWorkshop > Debugger] to view disassembly. Patch this conditional jump to `NOP (0x90)` to slide through the check.",
  requiredSkill: "ASM Control Flow",
  objective: (s) => s.doorLocked === false,
  hint: "Open ExploitWorkshop tab to see the disassembly. Find the JZ instruction at 0x0040100E. If you replace it with NOP (No Operation), the CPU just continues to the next line instead of jumping to 'Access Denied'.",
  tutorPersona: "Analyst: The Sentinel looks at your ID. If it's fake, it jumps to 'Arrest'. If you erase the 'Jump' command from its brain, it forgets to arrest you and just waves you through.",
  memoryLayout: [
    { key: 'doorLocked', label: 'JMP_CONDITION', type: 'bool', offset: 0x20 },
    { key: 'isNopEnabled', label: 'NOP_PATCH', type: 'bool', offset: 0x08 }
  ],
  initialState: { doorLocked: true, isNopEnabled: false },
  update: (s) => ({ doorLocked: !s.isNopEnabled }),
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
