
import { Level } from './types';

export const level24: Level = {
  id: 24,
  title: "Integrity: Weighing of the Heart",
  description: "The system weighs your `Health` against a `Checksum`. If you modify Health, the integrity check detects the change and triggers the alarm (score = 999). Two-step bypass: (1) NOP the checksum comparison instruction, (2) then modify health. Open [ExploitWorkshop > Debugger] to see the CMP instruction.",
  requiredSkill: "Checksum Evasion",
  objective: (s) => s.health > 100 && s.score !== 999,
  hint: "Step 1: Enable isNopEnabled to disable the integrity check. Step 2: Increase health above 100. If you modify health without NOPing the check first, alarm triggers.",
  tutorPersona: "Anubis: Your heart (Health) must be lighter than the feather (Checksum). But you seek to change your heart's weight. If you do so while I am watching, I will judge you guilty. Therefore, you must blind the judge before altering the scales.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 },
    { key: 'score', label: 'ALARM_STATUS', type: 'int', offset: 0x50 },
    { key: 'isNopEnabled', label: 'NOP_INTEGRITY', type: 'bool', offset: 0x08 }
  ],
  initialState: { health: 100, score: 0, isNopEnabled: false },
  update: (s) => {
    if (s.health !== 100 && !s.isNopEnabled) return { score: 999 };
    return { score: 0 };
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
