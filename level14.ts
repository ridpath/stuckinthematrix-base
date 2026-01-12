
import { Level } from './types';

export const level14: Level = {
  id: 14,
  title: "Anti-Tamper: The Integrity Warden",
  description: "Triple-layer integrity validation system protects the exit portal. The Guardian process continuously calculates three checksums every frame: INTEGRITY_HASH (derived from HEALTH via XOR transformation), VALIDATION_SUM (cumulative integrity), and GUARDIAN_KEY (master verification). Each depends on the others. Modern anti-cheat systems (BattlEye, EasyAntiCheat, Riot Vanguard) use multi-stage integrity checks to detect memory tampering. They hash critical memory regions, compare against known-good values, and crash if mismatches detected. Digital Rights Management (DRM) like Denuvo employs similar techniques: encrypt game code, validate decryption keys every frame, terminate if integrity fails. Your challenge: The system expects specific relationships between values. HEALTH=100 (player state). INTEGRITY_HASH must equal HEALTH XOR 0x5A (bitwise transformation for obfuscation). VALIDATION_SUM must equal HEALTH + INTEGRITY_HASH (cumulative check). GUARDIAN_KEY must equal HEALTH * 3 (master key). All four values validated each frame. Single mismatch triggers lockout. Real-world parallel: Kernel-mode anti-cheat drivers (Vanguard, BattlEye) run checksums on game memory/code every tick. Code signing (iOS, Windows Driver Signing) validates executable hashes before execution. TPM (Trusted Platform Module) chips store hardware-validated checksums. Your task: Reverse-engineer the integrity algorithm. Calculate correct values. Set all checksums simultaneously. The validation is atomic - partial success means total failure. Tools: Memory Scanner (find relationships between values), Hex Editor (precise multi-value manipulation). This is not guesswork - this is cryptanalysis. Understand the math. Forge the signature.",
  requiredSkill: "Multi-Stage Integrity Bypass & Checksum Forgery",
  objective: (s) => {
    const healthValid = s.health === 100;
    const hashValid = s.score === (s.health ^ 0x5A); // INTEGRITY_HASH = HEALTH XOR 0x5A
    const sumValid = s.sortValue1 === (s.health + s.score); // VALIDATION_SUM = HEALTH + HASH
    const keyValid = s.sortValue2 === (s.health * 3); // GUARDIAN_KEY = HEALTH * 3
    return healthValid && hashValid && sumValid && keyValid;
  },
  hint: "Four values. Three checksums. One algorithm. The hash transforms via XOR. The sum accumulates. The key multiplies. All must align. Calculate: HEALTH=100, INTEGRITY_HASH=100⊕0x5A=62, VALIDATION_SUM=100+62=162, GUARDIAN_KEY=100×3=300. Forge the chain.",
  tutorPersona: "The Warden: Integrity is layered verification. Each layer depends on the layer below. The hash obscures through transformation. The sum accumulates trust. The key validates authority. Break one layer, the system detects. You must understand the entire architecture - how each value derives from HEALTH. XOR is reversible: A ⊕ B = C, therefore C ⊕ B = A. The validation runs atomically - all checks pass or all fail. There is no partial bypass. Calculate the correct values. The algorithm is deterministic. HEALTH=100 (decimal 100, binary 01100100). INTEGRITY_HASH = HEALTH XOR 0x5A. 0x5A in decimal is 90 (binary 01011010). XOR operation: 01100100 XOR 01011010 = 00111110 = 62 decimal. VALIDATION_SUM = HEALTH + INTEGRITY_HASH = 100 + 62 = 162. GUARDIAN_KEY = HEALTH × 3 = 100 × 3 = 300. Set all four values correctly: HEALTH_VAL=100, INTEGRITY_HASH=62, VALIDATION_SUM=162, GUARDIAN_KEY=300. The warden sleeps when the signature matches.",
  memoryLayout: [
    { key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 },
    { key: 'score', label: 'INTEGRITY_HASH', type: 'int', offset: 0x500 },
    { key: 'sortValue1', label: 'VALIDATION_SUM', type: 'int', offset: 0x504 },
    { key: 'sortValue2', label: 'GUARDIAN_KEY', type: 'int', offset: 0x508 }
  ],
  initialState: { 
    health: 100, 
    score: 0,           // INTEGRITY_HASH (should be 62: 100 XOR 90)
    sortValue1: 0,      // VALIDATION_SUM (should be 162: 100 + 62)
    sortValue2: 0       // GUARDIAN_KEY (should be 300: 100 * 3)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
