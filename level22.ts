
import { Level } from './types';

export const level22: Level = {
  id: 22,
  title: "Validation: The Cerberus Protocol",
  description: "Three license validators run in sequence and each leaves a pass/fail flag. The current flag states are shown in System Monitor; you may forge the result flags instead of a serial. Make every validator report pass, then reach the exit portal.",
  requiredSkill: "Multi-Stage Validation Pipeline Bypass & Serial Key Algorithm Analysis",
  objective: (s) => {
    const lengthValid = s.sortValue1 === 1;    // LENGTH_CHECK (1 = PASS)
    const prefixValid = s.sortValue2 === 1;    // PREFIX_CHECK (1 = PASS)
    const checksumValid = s.sortValue3 === 1;  // CHECKSUM_VALIDATION (1 = PASS)
    return lengthValid && prefixValid && checksumValid;
  },
  hint: "You do not have to build a license key. Find the three result flags the validators write and make each report success.",
  tutorPersona: "The License Auditor: Software activation is three-headed beast. Stage 1: Length validator. Code checks 'if (strlen(key) != 16) reject()'. Key must be exactly 16 bytes. No more, no less. Set LENGTH_VALID=1 to bypass. Real-world: Windows keys fixed 25 chars (5 groups × 5 chars). Game CD-KEYs often 16 chars (memory-friendly, user-typeable). Length check is first barrier - wrong length rejected immediately without expensive crypto. Stage 2: Prefix validator. Code checks 'if (memcmp(key, \"ELITE-\", 6) != 0) reject()'. First 6 bytes must match magic prefix 0x45 0x4C 0x49 0x54 0x45 0x2D (ASCII 'ELITE-'). Set PREFIX_VALID=1. Real-world: Product families share prefixes. Windows Server keys start 'WIN-', Home keys start 'HOM-'. Game versions: retail keys start 'R-', OEM keys start 'O-'. Prefix identifies product tier, edition, region. Crackers generate keys with correct prefix for target edition. Stage 3: Checksum validator. Code sums ASCII values of all 16 key bytes. Checks 'if (sum != 1200) reject()'. Example: key 'ELITE-ABCDEF123' sums chars. Each char has ASCII value (E=69, L=76, etc). Sum must equal 1200 (integrity constant). Set CHECKSUM_VALID=1. Real-world: CD-KEY algorithms use checksums to detect typos. Luhn algorithm (credit cards, software keys) validates digit sequences. ISBN uses weighted sum. Prevents accidental invalid keys, forces key generators to compute valid checksums. Open Debugger in ExploitWorkshop. See validation assembly: CMP instruction for length (CMP EAX, 0x10), CALL memcmp for prefix, ADD loop for checksum sum. Identify where flags set. Three MOV instructions write validation results to memory. Patch flags: all three must be 1. Use Memory Scanner to find LENGTH_VALID/PREFIX_VALID/CHECKSUM_VALID addresses. Set all to 1. This node models the validator flags only; no serial input is read here. You're bypassing the validators directly. Understand pipeline. Patch all stages. Activate software.",
  memoryLayout: [
    { key: 'sortValue1', label: 'LENGTH_VALID', type: 'int', offset: 0xA0 },
    { key: 'sortValue2', label: 'PREFIX_VALID', type: 'int', offset: 0xA4 },
    { key: 'sortValue3', label: 'CHECKSUM_VALID', type: 'int', offset: 0xA8 }
  ],
  initialState: { 
    sortValue1: 0,  // LENGTH_VALID (0 = FAIL, should be set to 1 for PASS)
    sortValue2: 0,  // PREFIX_VALID (0 = FAIL, should be set to 1 for PASS)
    sortValue3: 0   // CHECKSUM_VALID (0 = FAIL, should be set to 1 for PASS)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
