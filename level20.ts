
import { Level } from './types';

export const level20: Level = {
  id: 20,
  title: "Obfuscation: The Opaque Predicate",
  description: "The code contains an 'Opaque Predicate' - junk logic to confuse analysis: `if (EAX ^ EAX != 0) { lock_door(); }`. Since any value XOR itself is always 0, this condition is ALWAYS false. The branch is never taken. This is an anti-analysis trick. Bypass it directly.",
  requiredSkill: "Deobfuscation",
  objective: (s) => s.doorLocked === false,
  hint: "Open [ExploitWorkshop > Debugger] to see the opaque predicate in assembly. The lock is a riddle: 'Lock if 0 != 0' (impossible). Just force doorLocked to false to bypass this trick.",
  tutorPersona: "Analyst: They've hidden the door behind a mathematical riddle that's always false - a distraction for automated tools. 'If zero is not zero, lock the door.' The answer? Ignore the riddle and force the lock open.",
  memoryLayout: [
    { key: 'doorLocked', label: 'OBSCURE_LOCK', type: 'bool', offset: 0x300 }
  ],
  initialState: { doorLocked: true },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
