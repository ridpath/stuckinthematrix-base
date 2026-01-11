
import { Level } from './types';

export const level7: Level = {
  id: 7,
  title: "Logic Gates: State Manipulation",
  description: "A locked door (firewall at X=310) blocks your path. In traditional gameplay, you would search for a KEY item and add it to inventory. But in memory hacking, every game state is just data. The door's lock status is a boolean at offset 0x60: LOCK_STATE. Current: TRUE (locked). Required: FALSE (unlocked). You can bypass the entire key-finding mechanic by directly flipping the lock bit.",
  requiredSkill: "Game State Manipulation & Logic Bypass",
  objective: (s) => s.doorLocked === false,
  hint: "1. Open Memory Scanner. 2. Look for LOCK_STATE (doorLocked) at offset 0x60. 3. Current value: 1 (TRUE/locked). 4. Change to: 0 (FALSE/unlocked). Note: You could also try adding a 'KEY' to POCKET_CONTENTS, but direct state manipulation is faster. This is the essence of memory hacking - why play the game as intended when you can rewrite the rules?",
  tutorPersona: "The Keymaker: I see doors. Doors everywhere. Each door is locked by a single bit. Most players search for keys... but the enlightened know: the lock itself is just a variable. Door.isLocked = true? Change it to false. The key never existed. The lock never existed. Only the bit existed, and you control the bit.",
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
