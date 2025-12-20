
import { Level } from './types';

export const level26: Level = {
  id: 26,
  title: "Anti-Debug: The Chronos Glitch",
  description: "The system checks CPU timestamps (RDTSC). If you pause with a debugger, time stops for you but not the CPU. The delay betrays you.",
  requiredSkill: "Timing Attack Bypass",
  objective: (s) => s.debugDetected === false && s.isAdmin,
  hint: "The code calculates `Time_End - Time_Start`. If the result is huge, it knows you paused. Patch the `JMP` that follows the comparison.",
  tutorPersona: "The Flash: You're too slow. To the machine, a second is an eternity. When you pause to think, the machine sees you freeze.",
  memoryLayout: [
    { key: 'debugDetected', label: 'DEBUG_FLAG', type: 'bool', offset: 0x800 },
    { key: 'isAdmin', label: 'ADMIN_ACCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { debugDetected: true, isAdmin: false },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
