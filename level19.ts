
import { Level } from './types';

export const level19: Level = {
  id: 19,
  title: "Jump Tables: The Dispatch Array",
  description: "Elevator control system uses switch-case statement with 4 floors. Modern compilers (GCC, Clang, MSVC) optimize switch statements into Jump Tables - contiguous arrays of function pointers indexed by case value. When user presses Floor button, CPU calculates offset into jump table, loads handler address, jumps to code. Real-world: Virtual function tables (C++ vtables dispatch methods), state machines (game AI, protocol parsers), opcode dispatchers (emulators, VMs, interpreters). Your scenario: Four-entry jump table corrupted. CASE_0 (Lobby, should be 0x401000), CASE_1 (Parking, should be 0x401100), CASE_2 (Office, should be 0x401200), CASE_3 (Roof, should be 0x401300). Currently all point to crash address 0xDEADBEEF. Jump table validator runs every frame, checks all four entries atomically - partial repair rejected. Real compilers generate this: switch(floor) { case 0: Lobby(); case 1: Parking(); case 2: Office(); case 3: Roof(); } transforms to: handlers[4] = {0x401000, 0x401100, 0x401200, 0x401300}; jmp handlers[floor]. Educational concepts: Compiler optimization, indirect jumps, function pointer arrays, dispatch tables, control flow indirection. This is not abstract - IDA Pro/Ghidra show jump tables in disassembly, game engines use jump tables for opcode dispatch, emulators (CHIP-8, NES) use them for instruction decoding. Techniques: Memory Scanner (locate/set handler addresses), Hex Editor (precise pointer manipulation), hybrid approach. Understand compiler transformations. Reconstruct dispatch array. Repair control flow.",
  requiredSkill: "Multi-Entry Jump Table Reconstruction & Dispatch Array Repair",
  objective: (s) => {
    const case0Valid = s.health === 0x401000;
    const case1Valid = s.ammo === 0x401100;
    const case2Valid = s.score === 0x401200;
    const case3Valid = s.sortValue1 === 0x401300;
    return case0Valid && case1Valid && case2Valid && case3Valid;
  },
  hint: "Four cases. Four handlers. One table. CASE_0=0x401000, CASE_1=0x401100, CASE_2=0x401200, CASE_3=0x401300. All entries must point to valid handlers. Reconstruct the dispatch array.",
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
