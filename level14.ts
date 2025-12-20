
import { Level } from './types';

export const level14: Level = {
  id: 14,
  title: "Integrity: The Checksum",
  description: "The system validates your entity data. `checksum` must equal `health`. Currently, `expected_checksum` is static (999), but your health is 100. Match them.",
  requiredSkill: "Logic Synchronization",
  objective: (s) => s.score === s.health, // Score used as checksum
  hint: "The system checks: `if (HEALTH != CHECKSUM) Crash()`. Find the Checksum address and set it to 100.",
  tutorPersona: "The Architect: We fingerprint every program. If the fingerprint changes, we purge it. Forge the fingerprint.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 },
    { key: 'score', label: 'CHECKSUM_EXPECT', type: 'int', offset: 0x500 }
  ],
  initialState: { health: 100, score: 999 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
