
import { Level } from './types';

export const level19: Level = {
  id: 19,
  title: "Jump Tables: The Dispatch Array",
  description: "A switch statement compiles to a jump table whose four entries all point at a crash address. Disassembly (.text) lists four valid handlers on a 0x100-byte stride: Lobby 0x401000, Parking 0x401100, Office 0x401200, Roof 0x401300; the canvas maps each CASE to its floor. Fill CASE_0_HANDLER (health), CASE_1_HANDLER (ammo), CASE_2_HANDLER (score) and CASE_3_HANDLER (sortValue1) with those handler addresses. Then reach the exit portal. Symbols: CASE_0_HANDLER, CASE_1_HANDLER, CASE_2_HANDLER, CASE_3_HANDLER (int).",
  requiredSkill: "Multi-Entry Jump Table Reconstruction & Dispatch Array Repair",
  objective: (s) => {
    const case0Valid = s.health === 0x401000;
    const case1Valid = s.ammo === 0x401100;
    const case2Valid = s.score === 0x401200;
    const case3Valid = s.sortValue1 === 0x401300;
    return case0Valid && case1Valid && case2Valid && case3Valid;
  },
  hint: "Every slot points at the crash handler. Match each CASE to its floor using the table on the canvas, then write that floor's handler address from the disassembly excerpt.",
  tutorPersona: "The Dispatcher: Jump tables are compiler-generated dispatch arrays. When code executes switch(input), CPU does not evaluate conditions sequentially. Compiler builds table: array of function addresses. At runtime: offset = input * sizeof(pointer), address = table[offset], jump to address. Your elevator has four floors, four handlers. CASE_0_HANDLER: Lobby code at 0x401000 (4198400 decimal). CASE_1_HANDLER: Parking code at 0x401100 (4198656 decimal). CASE_2_HANDLER: Office code at 0x401200 (4198912 decimal). CASE_3_HANDLER: Roof code at 0x401300 (4199168 decimal). Table entries currently all 0xDEADBEEF (invalid, causes crash when dereferenced). Set all four handler addresses correctly. Validator checks atomically - all valid or table rejected. Real-world: GCC generates jump tables for switches with 4+ cases (optimization). MSVC uses same technique. Disassemblers show: LEA RCX, [jump_table]; MOV RAX, [RCX + input*8]; JMP RAX. C++ virtual function tables work identically: vtable is array of method pointers, virtual call indexes into vtable. Game emulators dispatch opcodes via jump tables: opcode_handlers[256], CPU fetches byte, jumps to handlers[byte]. You are repairing what compiler generated. Understand indirection. Set all four entries. Restore dispatch.",
  memoryLayout: [
    { key: 'health', label: 'CASE_0_HANDLER', type: 'int', offset: 0x10 },
    { key: 'ammo', label: 'CASE_1_HANDLER', type: 'int', offset: 0x1C },
    { key: 'score', label: 'CASE_2_HANDLER', type: 'int', offset: 0x50 },
    { key: 'sortValue1', label: 'CASE_3_HANDLER', type: 'int', offset: 0xA0 }
  ],
  initialState: { 
    health: 0xDEADBEEF,
    ammo: 0xDEADBEEF,
    score: 0xDEADBEEF,
    sortValue1: 0xDEADBEEF
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
