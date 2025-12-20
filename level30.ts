
import { Level } from './types';

export const level30: Level = {
  id: 30,
  title: "Boss: Ascension",
  description: "ASLR is active. Integrity checks are active. Debugger detection is live. Combine all your skills. Become The One.",
  requiredSkill: "Mastery (All Skills)",
  objective: (s) => s.health > 9000 && !s.debugDetected && s.isAdmin,
  hint: "There is no spoon. (Script: Freeze Health, Hook Debug Check, Patch Admin).",
  tutorPersona: "Morpheus: I can only show you the door. You're the one that has to walk through it. Free your mind.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH', type: 'int', offset: 0x10 },
    { key: 'isAdmin', label: 'ADMIN', type: 'bool', offset: 0x30 },
    { key: 'debugDetected', label: 'DEBUG', type: 'bool', offset: 0x800 }
  ],
  initialState: { health: 100, isAdmin: false, debugDetected: true },
  update: (s) => {
     // The ultimate check: script must be running to counter integrity/debug, and values must be set
     if (!s.scriptRunning) return { health: 100, debugDetected: true, isAdmin: false };
     return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
