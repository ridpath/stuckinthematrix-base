
import { Level } from './types';

export const level25: Level = {
  id: 25,
  title: "Persistence: The Phoenix",
  description: "A Watchdog process resets your Health to 100 every few seconds. You cannot kill it. You must outpace it using automation.",
  requiredSkill: "Automated Hooking",
  objective: (s) => s.health > 1000,
  hint: "Open [Scripting]. Write a loop: `while true do write(health_addr, 9999) end`. The script writes faster than the watchdog resets.",
  tutorPersona: "Agent Smith: I will reboot you. I will reset you. I will do it a thousand times. You cannot win manually.",
  memoryLayout: [
    { key: 'health', label: 'PROTECTED_VAL', type: 'int', offset: 0x10 }
  ],
  initialState: { health: 100, integrityCheckTimer: 0 },
  update: (s) => {
    const newTimer = (s.integrityCheckTimer || 0) + 1;
    // Every 40 ticks, reset health if not frozen by script
    if (newTimer > 40) {
      if (!s.scriptRunning) return { health: 100, integrityCheckTimer: 0 };
      return { integrityCheckTimer: 0 };
    }
    return { integrityCheckTimer: newTimer };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
