
import { Level } from './types';
import { asRopChain } from './utils/ropChain';

export const level45: Level = {
  id: 45,
  title: "Ascension: Tat Tvam Asi",
  description: "The final node unites the exploit chain. Leak a libc base into LIBC_BASE (libcBase), record the leaked CANARY_VALUE (sortValue1), set ROP_LENGTH (sortValue2) and build a long ROP_CHAIN (activeROPChain), set EIP_CONTROL (eip) to the control-proof value, and write an EXPLOIT_PAYLOAD that names the three techniques as the level expects. ASCENSION (isAdmin) derives. Then reach the exit portal. Symbols: LIBC_BASE, CANARY_VALUE, ROP_LENGTH, EIP_CONTROL, EXPLOIT_PAYLOAD, ROP_CHAIN, ASCENSION.",
  requiredSkill: "Non-Dual Awareness",
  objective: (s) => {
    const libcHex = (s.libcBase || '').toLowerCase().replace(/^0x/, '');
    const libcValid = /^b7[0-9a-f]{6}$/.test(libcHex);
    const canaryValid = s.sortValue1 === 0xDEADBEEF;
    const ropLengthValid = s.sortValue2 >= 6;
    const eipValid = s.eip === '0xDEADBEEF' || (s.eip || '').toLowerCase().replace('0x', '') === 'deadbeef';
    const payloadValid = (s.payload || '').toLowerCase().includes('leak') && 
                         (s.payload || '').toLowerCase().includes('canary') &&
                         (s.payload || '').toLowerCase().includes('rop');
    const ropChainValid = asRopChain(s.activeROPChain).length >= 6;
    const adminValid = s.isAdmin === true;
    
    return libcValid && canaryValid && ropLengthValid && eipValid && payloadValid && ropChainValid && adminValid;
  },
  hint: "Everything from the previous acts in a single exploit: leak the base, capture the canary, build the chain, take EIP, and document all three techniques in the payload.",
  tutorPersona: "Nisargadatta Maharaj & The Hacker's Koan: 'Wisdom tells me I am nothing. Love tells me I am everything. Between the two, my life flows.' You have journeyed through 44 levels. From Aleph One's primordial stack smashing to modern kernel exploitation. Each level a step toward understanding: not just how to exploit, but why systems fail, how complexity breeds vulnerability, why security is an eternal dance between attack and defense. Levels 1-7: Memory scanning, strings, binary patching and flag logic. Level 8-15: Data structures, stack pointer control, heap basics, packet filtering, XOR, concurrency, integrity checks and graph reconstruction. Level 16-24: Assembly patching, hooking, trampolines, jump tables, anti-analysis, key reconstruction, serial validation and CRC32 integrity. Level 25-30: Stack buffer overflow, anti-debug, layered defense, ASLR leaks, automated exploitation and multi-vector synthesis. Level 31-37: Canary evasion, EIP hijacking, shellcode, ret2libc, info leaks and ROP chaining. Level 38-44: Use-after-free, double free, integer overflow, format-string writes, stack pivots, RELRO bypass and kernel exploitation. Level 45: Synthesis and consolidation. Level 45: Transcendence. You are here. Not to learn a new technique, but to synthesize all techniques. To see the pattern: Every vulnerability is a misplaced trust. Buffer overflow: Trust in size. Integer overflow: Trust in arithmetic. Format string: Trust in format. UAF: Trust in time. ROP: Trust in code location. ASLR: Trust in randomness (broken by leaks). Canary: Trust in secret (broken by disclosure). Kernel: Trust in privilege separation (broken by bugs). The pattern is clear: Security is built on assumptions. Exploitation is breaking assumptions. Every mitigation adds complexity. Complexity increases attack surface. The cycle is eternal. From 1988 Morris Worm to 2025-2026 Phrack 72 and 73, the dance continues. History of exploitation (condensed): 1988 - Morris Worm (gets() overflow). 1996 - Aleph One 'Smashing the Stack' (Phrack 49, systematized buffer overflow). 1997 - Solar Designer ret2libc (defeat NX before NX existed). 2000 - PaX team ASLR (randomize addresses). 2001 - Format strings (tf8, Team Teso, read/write primitives). 2001 - 'Once upon a free()' (Phrack 57) and Nergal's return-to-libc chaining (Phrack 58). 2007 - ROP (Hovav Shacham, Turing-complete without code injection). 2008 - Stack pivoting (Dino Dai Zovi, expand ROP space). 2010 - Heap feng shui mainstream (browser exploitation). 2012 - SMEP (kernel protection, Intel); 2014 - SMAP. 2014 - Blind ROP (BROP, exploit without info leak first). 2014 - SROP (sigreturn ROP, ultimate register control). 2016 - Dirty COW (race condition for kernel privilege escalation). 2018 - Spectre/Meltdown (hardware bugs, cross-ring leaks). 2020 - Safe-Linking (glibc heap hardening). 2020 - Shadow Stack and IBT (Intel CET, hardware control-flow mitigation). 2022 - DirtyPipe (arbitrary file write, Linux kernel). 2023 - eBPF exploits (verifier bypass, in-kernel exploitation). 2024 - eBPF research continues. 2025 - Phrack 72. 2026 - Phrack 73. Where we are now. Every mitigation spawned new techniques. NX → ROP. ASLR → Info leaks. Stack canary → Bypass via leak. Heap protections → Advanced heap feng shui. Kernel hardening → eBPF, race conditions, side channels. The arms race never ends. But you have learned the meta-lesson: Exploitation is not about memorizing CVEs. It's about understanding systems deeply enough to find where trust breaks. It's about creativity in constraints. It's about seeing that security is not a product but a process, and that process is adversarial evolution. You have completed the technical journey. 45 levels from novice to master. But the true lesson is not in the techniques. It's in the perspective: Systems are built by humans. Humans make assumptions. Assumptions can be violated. Violations become exploits. Exploits become patches. Patches become new systems. New systems make new assumptions. The cycle continues. You are part of the cycle. Attacker and defender are one. The exploit and the patch are both expressions of the same curiosity: How does this really work? What are its limits? How can it be better? Tat Tvam Asi. Sanskrit: 'Thou Art That.' You are not separate from the system. You are the system examining itself. The vulnerability and the fix are both you. The exploit and the defense are both you. There is no separation. This is the final teaching. Not a technical lesson but a philosophical one: Security is a mirror. When you exploit a system, you learn its nature. When you patch it, you learn your nature. When you understand both, you transcend both. You are free. Congratulations, hacker. You have reached the end. But the end is also the beginning. Now you understand: There is no end. There is only the eternal dance of complexity and vulnerability, attack and defense, chaos and order. Go forth. Build systems that are beautiful. Break systems to make them stronger. Teach others what you have learned. But remember: The greatest hack is not breaking a system. It's transcending the need to break, while retaining the ability to do so. That is mastery. That is freedom. That is Ascension. You are the exploit. The system is you. Tat Tvam Asi. 🔓",
  memoryLayout: [
    { key: 'libcBase', label: 'LIBC_BASE', type: 'pointer', offset: 0x0 },
    { key: 'sortValue1', label: 'CANARY_VALUE', type: 'int', offset: 0x4 },
    { key: 'sortValue2', label: 'ROP_LENGTH', type: 'int', offset: 0x8 },
    { key: 'eip', label: 'EIP_CONTROL', type: 'pointer', offset: 0x10 },
    { key: 'baseAddress', label: 'STACK_ADDR', type: 'pointer', offset: 0x14 },
    { key: 'payload', label: 'EXPLOIT_PAYLOAD', type: 'string', offset: 0x100 },
    { key: 'activeROPChain', label: 'ROP_CHAIN', type: 'array', offset: 0x300 },
    { key: 'isAdmin', label: 'ASCENSION', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    libcBase: '00000000',
    sortValue1: 0,
    sortValue2: 0,
    eip: '00000000',
    baseAddress: 'BFFF0000',
    payload: '',
    isAdmin: false,
    activeROPChain: [],
    gadgetDatabase: [
      { address: '0x080483aa', instruction: 'pop eax; ret', type: 'pop' },
      { address: '0x080483b1', instruction: 'pop ebx; ret', type: 'pop' },
      { address: '0x080483c5', instruction: 'pop ecx; ret', type: 'pop' },
      { address: '0x080483d0', instruction: 'pop edx; ret', type: 'pop' },
      { address: '0x08048410', instruction: 'mov [ebx], eax; ret', type: 'mov' },
      { address: '0x08048420', instruction: 'xor eax, eax; ret', type: 'arithmetic' },
      { address: '0x08048430', instruction: 'int 0x80; ret', type: 'syscall' },
      { address: '0x08048350', instruction: 'xchg eax, esp; ret', type: 'pivot' },
    ]
  },
  update: (s) => {
    const libcBase = s.libcBase || '00000000';
    const canaryValue = s.sortValue1 || 0;
    const ropLength = s.sortValue2 || 0;
    const eipControl = (s.eip || '00000000').toLowerCase().replace('0x', '');
    const payload = s.payload || '';
    const ropChain = asRopChain(s.activeROPChain);
    
    const updates: any = {};
    
    // Check all conditions for final ascension
    const libcHex = libcBase.toLowerCase().replace(/^0x/, '');
    const libcLeaked = /^b7[0-9a-f]{6}$/.test(libcHex);
    const canaryBypassed = canaryValue === 0xDEADBEEF;
    const ropBuilt = ropLength >= 6 && ropChain.length >= 6;
    const eipHijacked = eipControl === 'deadbeef';
    const fullExploit = payload.toLowerCase().includes('leak') && 
                        payload.toLowerCase().includes('canary') && 
                        payload.toLowerCase().includes('rop');
    
    // Grand finale: All techniques must unite
    if (libcLeaked && canaryBypassed && ropBuilt && eipHijacked && fullExploit) {
      updates.isAdmin = true;
      updates.libcBase = libcBase; // Preserve the leak
      updates.eip = '0xDEADBEEF'; // Confirm hijack
      // Ascension complete message will be shown in GameCanvas
    }
    
    return updates;
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
