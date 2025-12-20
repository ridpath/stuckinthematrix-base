
import { Level } from './types';

export const level7: Level = {
  id: 7,
  title: "Logic Gates: State Manipulation",
  description: "A locked door blocks the path. You can find the key, OR you can simply edit the 'doorLocked' state directly in memory.",
  requiredSkill: "State Manipulation",
  objective: (s) => s.doorLocked === false,
  hint: "Why search for a key when you can remove the lock? Find the boolean controlling the door state.",
  tutorPersona: "The Keymaker: There are doors that do not open. But these doors are made of code. Change the state from Closed (1) to Open (0).",
  memoryLayout: [
    { key: 'doorLocked', label: 'LOCK_STATE', type: 'bool', offset: 0x60 },
    { key: 'inventory', label: 'POCKET_CONTENTS', type: 'string', offset: 0x80 }
  ],
  initialState: { doorLocked: true, inventory: ['LINT'] },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 300, height: 40, type: 'static' },
    { id: 'p2', x: 350, y: 280, width: 450, height: 40, type: 'static' }
  ],
  hazards: [{ id: 'gate', x: 310, y: 0, width: 30, height: 280, damage: 0, type: 'firewall' }]
};
