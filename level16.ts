
import { Level } from './types';

export const level16: Level = {
  id: 16,
  title: "Assembly Patching: The Instruction Rewriter",
  description: "Three conditional jumps guard the validation routine: OPCODE_1 (health), OPCODE_2 (ammo) and OPCODE_3 (score), holding jump opcodes. Replace every jump opcode with the single-byte no-operation opcode so execution falls through the checks, then reach the exit portal. Symbols: OPCODE_1, OPCODE_2, OPCODE_3 (int).",
  requiredSkill: "Multi-Opcode Patching & Control Flow Hijacking",
  objective: (s) => {
    const opcode1Patched = s.health === 0x90; // OPCODE_1 should be NOP (0x90)
    const opcode2Patched = s.ammo === 0x90;   // OPCODE_2 should be NOP (0x90)
    const opcode3Patched = s.score === 0x90;  // OPCODE_3 should be NOP (0x90)
    return opcode1Patched && opcode2Patched && opcode3Patched;
  },
  hint: "Read the disassembly to see which jumps guard the check, then replace their opcodes with the opcode that does nothing.",
  tutorPersona: "The Disassembler: Assembly is machine truth. Each byte is an instruction. Conditional jumps are decisions. JZ: jump if zero flag set. JNZ: jump if zero flag clear. JMP: always jump. These are x86 opcodes, the language of the CPU. The validation routine has three decision points. Each jumps to denial. To bypass, you must neutralize all three. NOP (0x90) is the silence instruction - do nothing, continue. Patch OPCODE_1 at 0x600: change 0x74 (JZ) to 0x90 (NOP). Patch OPCODE_2 at 0x604: change 0x75 (JNZ) to 0x90. Patch OPCODE_3 at 0x608: change 0xEB (JMP) to 0x90. The CPU will execute linearly, never branching to denial handler. This is how trainers work: scan for jump opcodes near health/ammo code, replace with NOPs, invincibility achieved. This is how cracks work: find license check jumps, NOP them, software unlocked. All three opcodes must be 0x90 simultaneously. Atomic patching. Rewrite the machine code.",
  memoryLayout: [
    { key: 'health', label: 'OPCODE_1', type: 'int', offset: 0x600 },
    { key: 'ammo', label: 'OPCODE_2', type: 'int', offset: 0x604 },
    { key: 'score', label: 'OPCODE_3', type: 'int', offset: 0x608 }
  ],
  initialState: { 
    health: 0x74,  // JZ opcode (should be 0x90 = NOP)
    ammo: 0x75,    // JNZ opcode (should be 0x90 = NOP)
    score: 0xEB    // JMP opcode (should be 0x90 = NOP)
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
