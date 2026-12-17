
import { Level } from './types';

export const level4: Level = {
  id: 4,
  title: "Privilege Escalation: The Bit Flip",
  description: "A firewall gate at x=600 stays shut until your privilege flag is set. The gate reads ACCESS_FLAG (isAdmin, boolean) in memory; it is cleared at the start. Flip that flag to the open state, then walk through the gate to the exit portal. Symbols: ACCESS_FLAG (isAdmin, bool).",
  requiredSkill: "Hex Editing & Boolean Manipulation",
  objective: (s) => s.isAdmin === true,
  hint: "The gate asks a yes-or-no question in memory. Find the boolean the level names and answer it in the affirmative.",
  tutorPersona: "NisargDaemon: Authority is an illusion. In the real world, becoming admin requires credentials, authentication, trust. In memory, it is just a switch at offset 0x30 in the process heap. A single byte flip - 0x00 to 0x01 - separates 'GUEST' from 'ROOT'. Edit the hex. The system will obey.",
  memoryLayout: [{ key: 'isAdmin', label: 'ACCESS_FLAG', type: 'bool', offset: 0x30 }],
  initialState: { isAdmin: false },
  platforms: [
    { id: 'p1', x: 0, y: 280, width: 590, height: 40, type: 'static' },
    { id: 'p2', x: 630, y: 280, width: 170, height: 40, type: 'static' }
  ],
  // height must span the FULL travel band: the player box is 18px and Y is clamped to 0..400
  // (free flight, no gravity), so a wall only blocks the column if y+height >= 418.
  hazards: [{ id: 'gate', x: 600, y: 0, width: 20, height: 420, damage: 0, type: 'firewall' }]
};
