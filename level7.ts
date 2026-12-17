
import { Level } from './types';

export const level7: Level = {
  id: 7,
  title: "Boolean Logic Bypass: Direct State Manipulation",
  description: "A locked door blocks the walkway at x=310. The lock state lives in LOCK_STATE (doorLocked, boolean, offset 0x60) and the door logic checks it every frame. Clear the lock flag so the door believes it is already open, then reach the exit portal. Symbols: LOCK_STATE (doorLocked, bool).",
  requiredSkill: "State Flag Manipulation & Boolean Logic Bypass",
  objective: (s) => s.doorLocked === false,
  hint: "The key is not in the level. The lock itself is a flag in memory; find it and clear it.",
  tutorPersona: "The Lockpicker: Doors are illusions. A locked door is just a boolean variable set to TRUE. The game engine asks: 'Is the door locked?' If you control memory, you control the answer. The key is narrative - the lock is logic. Speedrunners have been doing this for decades. Why play through 30 minutes of fetch quests when you can flip a single bit? Every permission check, every progression gate, every 'you need X to proceed' - they're all just if() statements reading from memory. Rewrite the condition. Rewrite reality.",
  memoryLayout: [
    { key: 'doorLocked', label: 'LOCK_STATE', type: 'bool', offset: 0x60 },
    { key: 'inventory', label: 'POCKET_CONTENTS', type: 'string', offset: 0x80 }
  ],
  initialState: { doorLocked: true, inventory: ['LINT'] },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 300, height: 40, type: 'static' },
    { id: 'p2', x: 350, y: 280, width: 450, height: 40, type: 'static' }
  ],
  // height must span the FULL travel band: the player box is 18px and Y is clamped to 0..400
  // (free flight, no gravity), so a wall only blocks the column if y+height >= 418.
  hazards: [{ id: 'gate', x: 310, y: 0, width: 30, height: 420, damage: 0, type: 'firewall' }]
};
