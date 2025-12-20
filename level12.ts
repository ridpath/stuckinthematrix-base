
import { Level } from './types';

export const level12: Level = {
  id: 12,
  title: "Encryption: The XOR Cipher",
  description: "The exit coordinates are encrypted. The system calculates: `Real_Pos = Encrypted_Pos ^ Key`. If you set the Key to 0, then `Real_Pos = Encrypted_Pos`. Bypass the decryption.",
  requiredSkill: "Crypto Bypass",
  objective: (s) => s.score === 0, // Score used as key variable
  hint: "XOR with 0 returns the original value. Patch the 'XOR_KEY' at 0x400 to 0x00.",
  tutorPersona: "Cypher: The code is a lock. The key is 0x41. But if you remove the lock (Key = 0), the door opens itself.",
  memoryLayout: [
    { key: 'score', label: 'XOR_KEY_VAL', type: 'byte', offset: 0x400 }
  ],
  initialState: { score: 65 },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
