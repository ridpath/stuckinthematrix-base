
import { Level } from './types';

export const level12: Level = {
  id: 12,
  title: "Cryptanalysis: The XOR Identity",
  description: "Exit coordinates are stored encrypted as ciphertext XOR key. The key lives in XOR_KEY, a byte field. Remove the key's effect so the ciphertext decrypts to its own plaintext, then reach the exit portal. Symbols: XOR_KEY (byte).",
  requiredSkill: "Cryptographic Exploitation & Bitwise Logic",
  objective: (s) => s.score === 0, // Score used as XOR_KEY
  hint: "XOR has an identity element that is not a secret. Ask what key value makes the ciphertext pass through the transformation unchanged.",
  tutorPersona: "The Cryptographer: Encryption is mathematical transformation. XOR is reversible symmetry - the same operation encrypts and decrypts. The security lives in the key, not the algorithm. Here, the key is 0x41 (65 decimal). In this story the exit coordinates are XORed with this value. The engine believes it is decrypting. But decryption is only necessary if encryption occurred. XOR has an identity element: zero. A ⊕ 0 = A. A ⊕ A = 0. These are not exploits - they are mathematical truths. Set the key to zero, and the cipher becomes transparent. The ciphertext passes through unchanged. This is not breaking encryption - this is removing it. The algorithm still runs, still performs XOR, still 'decrypts' - but with K=0, decryption is identity. Change the key. Collapse the transformation.",
  memoryLayout: [
    { key: 'score', label: 'XOR_KEY', type: 'byte', offset: 0x400 },
    { key: 'playerX', label: 'EXIT_COORD_ENC', type: 'int', offset: 0x44 }
  ],
  initialState: { 
    score: 65, // XOR_KEY = 0x41
    playerX: 50,
    playerY: 200
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
