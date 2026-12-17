
import { Level } from './types';
import { asRopChain } from './utils/ropChain';

/**
 * True only when the ROP chain is the exact ordered sequence the level
 * teaches: pop eax ; ret, then pop ebx ; ret, then mov [ebx], eax ; ret
 * (production-gaps item 12 — the old `.some` checks accepted any order).
 * Formatting is normalised so '0x080483aa', '080483aa' and '80483aa' agree.
 */
export function ropChainInOrder(chain: unknown): boolean {
  const list = asRopChain(chain);
  const normalize = (address: string): string =>
    String(address).toLowerCase().replace('0x', '').padStart(8, '0');
  const expected = ['080483aa', '080483b1', '08048410'];
  return (
    list.length === 3 && list.every((address, index) => normalize(address) === expected[index])
  );
}

export const level37: Level = {
  id: 37,
  title: "ROP Chain: The Weaver",
  description: "Return-Oriented Programming chains existing instruction sequences that end in a return. Read the gadget database: choose GADGET_1 (baseAddress), GADGET_2 (libcBase) and GADGET_3 (eip) for the load, destination and store roles; set EAX_VALUE (sortValue1) to the value to write, record CHAIN_LENGTH (sortValue2), and build ROP_CHAIN (activeROPChain) in the order the gadget roles require. The simulator sequences gadget addresses only; operands and the memory write are not modeled. ROP_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: GADGET_1, GADGET_2, GADGET_3, EAX_VALUE, CHAIN_LENGTH, ROP_CHAIN, ROP_SUCCESS.",
  requiredSkill: "ROP Chaining",
  objective: (s) => {
    const baseAddrStr = (s.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0');
    const libcBaseStr = (s.libcBase || '').toLowerCase().replace('0x', '').padStart(8, '0');
    const eipStr = (s.eip || '').toLowerCase().replace('0x', '').padStart(8, '0');
    
    const gadget1Valid = baseAddrStr === '080483aa';
    const gadget2Valid = libcBaseStr === '080483b1';
    const gadget3Valid = eipStr === '08048410';
    const eaxValue = s.sortValue1 === 0xDEADBEEF;
    const chain = asRopChain(s.activeROPChain);
    const chainLength = s.sortValue2 >= 3;
    // The chain must be the exact ordered sequence, not merely contain the
    // three gadgets (production-gaps item 12).
    const chainValid = ropChainInOrder(chain);
    const ropSuccess = s.isAdmin === true;
    return gadget1Valid && gadget2Valid && gadget3Valid && eaxValue && chainLength && chainValid && ropSuccess;
  },
  hint: "Read the gadget database. Match each gadget to its role in the load-store sequence, then build the chain in the order the instructions need.",
  tutorPersona: "Hovav Shacham/The Geometry of Innocent Flesh on the Bone: When they take away your ability to write code, execute theirs in a new order. History: 2007 - Hovav Shacham (UC San Diego) publishes 'The Geometry of Innocent Flesh on the Bone: Return-into-libc without Function Calls (on the x86)' at ACM CCS 2007. Revolutionary concept: Turing-complete computation using only existing code sequences. Context: 2003-2007 - DEP/NX widely deployed (Windows XP SP2, Linux PaX, OpenBSD W^X). ret2libc (Level 34, Solar Designer 1997) limited to calling existing functions with static arguments. Shacham's insight: Don't need full functions - only short instruction sequences (gadgets) ending in RET. Gadget anatomy: 'pop eax; ret' (2 bytes: 58 c3), 'mov [ebx], eax; ret' (3 bytes: 89 03 c3), 'xor eax, eax; ret'. Each gadget = 1 micro-operation. Chain gadgets by controlling stack: Overflow buffer → Overwrite RET with gadget1_addr → Stack contains: [gadget2_addr][data1][gadget3_addr][data2] → CPU executes RET → Jumps to gadget1 → Gadget1 executes → RET loads gadget2_addr from stack → Repeat. Stack becomes instruction stream. Example ROP chain for write(1, 'Hacked', 6): Gadget chain: [pop eax; ret][0x4][pop ebx; ret][0x1][pop ecx; ret][string_addr][pop edx; ret][0x6][int 0x80; ret] → Sets registers for syscall → Executes write() → All using existing code. Turing-completeness proof: Shacham demonstrated full x86 instruction set emulation using libc gadgets: arithmetic (add, sub, xor), logic (and, or), control flow (conditional jumps via stack manipulation), memory access (load, store). Gadget discovery: 2007-2010 - ROPgadget tools emerge (Jonathan Salwan's ROPgadget, Ropper). Process: Disassemble binary → Search for byte sequences ending in C3 (RET) → Classify by operation (pop, mov, arithmetic, syscall). Surprising density: libc.so contains 10,000+ gadgets in ~1.5MB. Unintended instructions: x86 variable-length encoding allows interpreting middle of instruction as different gadget. Example: Instruction '89 03 c3' (mov [ebx], eax; ret) at 0x08048410 from the gadget table. Starting at 0x08048412 executes 'c3' (ret) alone - a single-byte gadget; starting at 0x08048411 decodes '03 c3' (add eax, ebx). 2010 - Return-Oriented Programming becomes standard exploitation technique. Real-world exploits: 2010 CVE-2010-0188 - Adobe Reader ROP chain (bypassed DEP). 2012 - JIT spraying + ROP in browsers (pwn2own competitions). 2014 CVE-2014-0497 - Flash Player ROP exploit (Angler exploit kit). 2016 - Dirty COW (CVE-2016-5195) privilege escalation used ROP in kernel exploits. Defenses against ROP: 2012 - kBouncer, ROPdefender (runtime detection, checking RET instruction alignment). 2014 - Control Flow Integrity (CFI, Microsoft EMET, LLVM CFI). Concept: Build control flow graph (CFG) at compile-time → Runtime checks ensure JMPs/RETs only target valid destinations in CFG → ROP gadgets violate CFG → Termination. Limitations: Coarse-grained CFI (many valid targets) bypassable. 2016 - Intel CET (Control-flow Enforcement Technology). Shadow Stack: Hardware-maintained parallel stack storing return addresses → On RET, CPU compares RET target with shadow stack → Mismatch = exception → ROP broken at hardware level. Available in 11th gen Intel (2020+), adoption slow. Modern ROP (2015-2024): JOP (Jump-Oriented Programming, 2011, Checkoway/Shacham) - uses JMP/CALL instead of RET, bypasses RET-focused defenses. SROP (Sigreturn-Oriented Programming, 2014, Bosman/Bos) - abuses sigreturn syscall to set all registers at once (single gadget sets EAX, EBX, ECX, EDX, ESI, EDI, EBP, ESP, EIP). Blind ROP (BROP, 2014, Bittau) - discover gadgets remotely without binary access via crash oracles (send payloads, detect crashes, infer gadget locations). ROP chains in modern exploits: 2017 - Stack Clash (CVE-2017-1000364/1000366/1000367/1000370/1000371/1000373/1000374/1000375/1000376/1000377/1000379) combined stack overflow with ROP. 2018 - Spectre/Meltdown mitigations (KPTI, retpoline) introduced ROP-like gadgets in kernel. 2021 - ProxyLogon (CVE-2021-26855) Exchange Server ROP chain. ROP + ASLR bypass: Info leak required (Level 35) → Leak code pointer → Calculate gadget addresses → Build chain dynamically. Exploitation flow: Buffer overflow (gain stack control) → Info leak (defeat ASLR, find gadgets) → ROP chain (defeat NX, execute syscall) → Shell/privilege escalation. The Weaver's wisdom: You do not write the instructions, you rearrange them. The code is already there, waiting to be read in a new sequence. Defense stacking: No single mitigation stops exploitation. Modern systems require: NX (prevent code injection) + ASLR (randomize addresses) + PIE (randomize executable) + Stack canaries (detect overflow) + CFI (restrict control flow) + CET (shadow stack). Exploitation requires: Info leak → Canary leak → ROP chain → Syscall. Each defense broken by one technique, all defenses broken by chaining techniques. The eternal arms race continues. 2024 state: ROP remains viable on systems without CET. Embedded systems, IoT, legacy software vulnerable. Modern exploits combine: Heap feng shui (shape memory layout) → Use-after-free (gain arbitrary write) → Info leak (defeat ASLR) → ROP chain (defeat NX) → Sandbox escape (elevate privileges). Multi-stage exploits, each stage defeating one protection. The Weaver: Your gadgets are your threads. Your stack is your loom. Weave a tapestry of execution from the innocent flesh of the binary. Every byte has a purpose when read in the right order.",
  memoryLayout: [
    { key: 'baseAddress', label: 'GADGET_1', type: 'pointer', offset: 0x0 },
    { key: 'libcBase', label: 'GADGET_2', type: 'pointer', offset: 0x4 },
    { key: 'eip', label: 'GADGET_3', type: 'pointer', offset: 0x8 },
    { key: 'sortValue1', label: 'EAX_VALUE', type: 'int', offset: 0x10 },
    { key: 'sortValue2', label: 'CHAIN_LENGTH', type: 'int', offset: 0x14 },
    { key: 'activeROPChain', label: 'ROP_CHAIN', type: 'array', offset: 0x300 },
    { key: 'isAdmin', label: 'ROP_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    baseAddress: '00000000',
    libcBase: '00000000',
    eip: '00000000',
    sortValue1: 0,
    sortValue2: 0,
    activeROPChain: [],
    isAdmin: false,
    gadgetDatabase: [
      { address: '0x080483aa', instruction: 'pop eax; ret', type: 'pop' },
      { address: '0x080483b1', instruction: 'pop ebx; ret', type: 'pop' },
      { address: '0x08048410', instruction: 'mov [ebx], eax; ret', type: 'mov' }
    ]
  },
  update: (s) => {
    const expectedGadget1 = 0x080483aa;
    const expectedGadget2 = 0x080483b1;
    const expectedGadget3 = 0x08048410;
    
    const gadget1 = parseInt((s.baseAddress || '00000000').replace('0x', ''), 16);
    const gadget2 = parseInt((s.libcBase || '00000000').replace('0x', ''), 16);
    const gadget3 = parseInt((s.eip || '00000000').replace('0x', ''), 16);
    
    const gadget1Valid = gadget1 === expectedGadget1;
    const gadget2Valid = gadget2 === expectedGadget2;
    const gadget3Valid = gadget3 === expectedGadget3;
    const eaxValueValid = s.sortValue1 === 0xDEADBEEF;
    const chain = asRopChain(s.activeROPChain);
    const chainLengthValid = s.sortValue2 >= 3 && chain.length >= 3;
    // Exact ordered sequence: the weaver's loom is a fixed pattern, not a bag
    // of gadgets (production-gaps item 12).
    const chainStructureValid = ropChainInOrder(chain);
    
    const updates: any = {};
    
    if (gadget1Valid && gadget2Valid && gadget3Valid && eaxValueValid && chainLengthValid && chainStructureValid) {
      updates.isAdmin = true;
    }
    
    return updates;
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
