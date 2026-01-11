
import { Level } from './types';

export const level29: Level = {
  id: 29,
  title: "Automation: The Puppet Master",
  description: "Task requires automation - manual memory editing is inefficient for complex modifications. Learn Lua scripting for memory manipulation. Open ScriptTerminal and write a script that: 1) Scans memory for value 100, 2) Stores the address, 3) Writes 9999 to that address. This simulates real game hacking tools like Cheat Engine's Lua scripting, Process Hacker automation, or frida scripts for mobile reverse engineering.",
  requiredSkill: "Lua Scripting",
  objective: (s) => s.health === 9999 && s.scriptRunning,
  hint: "ScriptTerminal syntax: addr = scan(100); write(addr, 9999); Enable scriptRunning to execute. Check SystemMonitor to verify execution.",
  tutorPersona: "The Puppeteer: Why pull the strings yourself? Build a machine to pull them for you. Sit back and watch.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 }
  ],
  initialState: { health: 100 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
