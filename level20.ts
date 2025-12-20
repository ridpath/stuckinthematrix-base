
import { Level } from './types';

export const level20: Level = {
  id: 20,
  title: "Obfuscation: The Opaque Predicate",
  description: "The code contains a junk check: `if (EAX ^ EAX != 0)`. Since a number XOR itself is always 0, this branch is never taken. Force the code to take the 'impossible' path.",
  requiredSkill: "Deobfuscation",
  objective: (s) => s.doorLocked === false,
  hint: "The lock is a riddle: 'Open if 0 is not 0'. It's a trick to confuse automated scanners. Force the boolean to False.",
  tutorPersona: "Analyst: They've hidden the door behind a riddle that's always false. 'If zero is not zero, lock door'. Ignore the riddle.",
  memoryLayout: [
    { key: 'doorLocked', label: 'OBSCURE_LOCK', type: 'bool', offset: 0x300 }
  ],
  initialState: { doorLocked: true },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
