
import { Level } from './types';

export const level24: Level = {
  id: 24,
  title: "Integrity: Weighing of the Heart",
  description: "The system weighs your `Health` against a `Checksum`. If you modify Health, the scale tips and the alarm triggers. Disable the scale (NOP the check).",
  requiredSkill: "Checksum Evasion",
  objective: (s) => s.health > 100 && s.score !== 999, // Score used as "alarm" flag
  hint: "When Health changes, the code runs `CMP HEALTH, CHECKSUM`. Find that instruction in ASM and replace it with `NOP`.",
  tutorPersona: "Anubis: Your heart (Health) must be lighter than the feather (Checksum). If you change your heart, you must blind the judge.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 },
    { key: 'score', label: 'ALARM_STATUS', type: 'int', offset: 0x50 }
  ],
  initialState: { health: 100, score: 0 },
  update: (s) => {
    if (s.health !== 100 && !s.isNopEnabled) return { score: 999 }; // Trigger alarm
    return { score: 0 };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
