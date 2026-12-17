
import { Level } from './types';

export const level21: Level = {
  id: 21,
  title: "XOR Cryptography: The Key Reconstruction",
  description: "Four encrypted bytes each satisfy a known-plaintext constraint: KEY_BYTE_0–3 (health, ammo, score, sortValue1) XOR a per-byte constant equals a target byte shown in the disassembly. Recover the four key bytes from their constraints, then reach the exit portal. Symbols: KEY_BYTE_0, KEY_BYTE_1, KEY_BYTE_2, KEY_BYTE_3 (byte).",
  requiredSkill: "Multi-Byte XOR Key Reconstruction & Constraint Cryptanalysis",
  objective: (s) => {
    const byte0Valid = s.health === 0x52;      // KEY_BYTE_0: 0x13 ^ 0x41 = 0x52
    const byte1Valid = s.ammo === 0x4B;        // KEY_BYTE_1: 0x64 ^ 0x2F = 0x4B
    const byte2Valid = s.score === 0x7E;       // KEY_BYTE_2: 0x67 ^ 0x19 = 0x7E
    const byte3Valid = s.sortValue1 === 0xAC;  // KEY_BYTE_3: 0x76 ^ 0xDA = 0xAC
    return byte0Valid && byte1Valid && byte2Valid && byte3Valid;
  },
  hint: "XOR undoes itself. For each byte you have the plaintext and the mask; solve for the key, convert to the number base your tool expects, and write the bytes in order.",
  tutorPersona: "The Cryptanalyst: XOR is the mirror cipher - reversible, self-inverse, weak alone but common in obfuscation. Real malware uses XOR for traffic encryption because fast, simple, looks random to untrained eye. Zeus banking trojan XORs C2 packets. Emotet XORs embedded strings. Cobalt Strike beacons use XOR encoding. Why? XOR with wrong key produces garbage - hides structure. But XOR is vulnerable to known-plaintext attack. If you know plaintext and ciphertext, derive key trivially: KEY = PLAINTEXT ^ CIPHERTEXT. Your scenario: Four XOR constraints validate encryption key used for C2 channel. Each constraint is known-plaintext pair. Constraint 1: KEY_BYTE_0 XORed with 0x41 produces 0x13. Solve: KEY_BYTE_0 = 0x13 ^ 0x41 = 0x52 (82 decimal). XOR property: (A ^ B) ^ B = A. Constraint 2: KEY_BYTE_1 ^ 0x2F = 0x64. Solve: KEY_BYTE_1 = 0x64 ^ 0x2F = 0x4B (75 decimal). Constraint 3: KEY_BYTE_2 ^ 0x19 = 0x67. Solve: KEY_BYTE_2 = 0x67 ^ 0x19 = 0x7E (126 decimal). Constraint 4: KEY_BYTE_3 ^ 0xDA = 0x76. Solve: KEY_BYTE_3 = 0x76 ^ 0xDA = 0xAC (172 decimal). In real cryptanalysis: capture encrypted packet, identify protocol markers (magic bytes, headers), XOR known plaintext with ciphertext to extract key. Multi-byte keys work same way - derive each byte independently via known pairs. Key validator checks all four bytes atomically. Partial key fails. This is how analysts break XOR obfuscation in malware configs, game save encryption, weak VPN protocols. XOR alone is not secure encryption - use for obfuscation only. Modern malware layers XOR with AES/RSA for real security. Your task: Apply known-plaintext attack. Calculate four key bytes using XOR reversibility. Set all four correctly. Key reconstruction complete.",
  memoryLayout: [
    { key: 'health', label: 'KEY_BYTE_0', type: 'byte', offset: 0x10 },
    { key: 'ammo', label: 'KEY_BYTE_1', type: 'byte', offset: 0x1C },
    { key: 'score', label: 'KEY_BYTE_2', type: 'byte', offset: 0x50 },
    { key: 'sortValue1', label: 'KEY_BYTE_3', type: 'byte', offset: 0xA0 }
  ],
  initialState: { 
    health: 100,    // Repurposed as KEY_BYTE_0 but needs >0 to prevent BSOD (should be 0x52 = 82)
    ammo: 0,        // KEY_BYTE_1 (should be 0x4B = 75)
    score: 0,       // KEY_BYTE_2 (should be 0x7E = 126)
    sortValue1: 0   // KEY_BYTE_3 (should be 0xAC = 172)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
