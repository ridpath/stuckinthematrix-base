
import { Level } from './types';

export const level29: Level = {
  id: 29,
  title: "Automation: The Puppet Master",
  description: "Manual hacking is too slow for this sector. Write a Lua script to automatically scan for 100 health and set it to 9999.",
  requiredSkill: "Lua Scripting",
  objective: (s) => s.health === 9999 && s.scriptRunning,
  hint: "Use `scan(100)` then `write(addr, 9999)` in the Script Terminal. Let the code do the work.",
  tutorPersona: "The Puppeteer: Why pull the strings yourself? Build a machine to pull them for you. Sit back and watch.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 }
  ],
  initialState: { health: 100 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
