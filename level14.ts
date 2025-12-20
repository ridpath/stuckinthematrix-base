
import { Level } from './types';

export const level14: Level = {
  id: 14,
  title: "Integrity Verification",
  description: "GOAL: The system runs a checksum every 10 seconds. You must patch the 'expected_checksum' to match your current health.",
  requiredSkill: "Logic Synchronization",
  objective: (s) => s.score === s.health, // Score used as checksum
  hint: "Find the health value. Find the checksum value. Make them identical.",
  tutorPersona: "Analyst: The system is checking itself. If the reality doesn't match the expected sum, it reverts. Synchronize the expectation.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 },
    { key: 'score', label: 'CHECKSUM_EXPECT', type: 'int', offset: 0x500 }
  ],
  initialState: { health: 100, score: 999 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
