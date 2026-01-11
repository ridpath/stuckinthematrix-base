
import { Level } from './types';

export const level4: Level = {
  id: 4,
  title: "Privilege Escalation: The Bit Flip",
  description: "A security gate blocks the exit at X=600. The system checks a boolean flag 'isAdmin' to determine access rights. Currently: FALSE (stored as 0 in memory). Required: TRUE (stored as 1). Use Memory Scanner to find ACCESS_FLAG at offset 0x30 and change it from 0 to 1. The gate will open when isAdmin becomes true.",
  requiredSkill: "Boolean Data Type & Privilege Escalation",
  objective: (s) => s.isAdmin === true,
  hint: "1. Open Memory Scanner. 2. Scan for Boolean type or Integer value 0. 3. Find ACCESS_FLAG (isAdmin) at offset 0x30. 4. Change value from 0 (FALSE) to 1 (TRUE). In memory, booleans are just bytes: 0x00 = false, 0x01 = true. Simple bit flip grants admin access.",
  tutorPersona: "The Operator: Authority is an illusion. In the real world, becoming admin requires credentials, authentication, trust. In memory, it is just a switch at address 0x30. A single bit separates 'GUEST' from 'ROOT'. Flip it. The system will obey.",
  memoryLayout: [{ key: 'isAdmin', label: 'ACCESS_FLAG', type: 'bool', offset: 0x30 }],
  initialState: { isAdmin: false },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 590, height: 40, type: 'static' },
    { id: 'p2', x: 630, y: 280, width: 170, height: 40, type: 'static' }
  ],
  hazards: [{ id: 'gate', x: 600, y: 0, width: 20, height: 280, damage: 0, type: 'firewall' }]
};
