
import { Level } from './types';

export const level12: Level = {
  id: 12,
  title: "Cryptographic Keys",
  description: "GOAL: The exit is XOR-encrypted. The key is 0x41. Patch the cipher_key to 0x00 to bypass encryption.",
  requiredSkill: "Crypto Bypass",
  objective: (s) => s.score === 0, // Score used as key variable
  hint: "Find the address storing the XOR key (Current: 65). Patch it to 0. XOR with 0 does nothing.",
  tutorPersona: "Analyst: They've scrambled the exit path. But encryption is only as strong as its key storage. If the key is zero, the lock is open.",
  memoryLayout: [
    { key: 'score', label: 'XOR_KEY_VAL', type: 'byte', offset: 0x400 }
  ],
  initialState: { score: 65 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
