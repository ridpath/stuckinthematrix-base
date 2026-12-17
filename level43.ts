
import { Level } from './types';

export const level43: Level = {
  id: 43,
  title: "Full RELRO: The Immutable Law",
  description: "In this simulated 32-bit glibc model (both adjacent 4-byte hook slots, so overwriting both is an 8-byte write), RELRO makes the GOT read-only while the malloc and free hook pointers stay writable. Set the malloc and free hook addresses to the libc targets, overwrite both with the hijack value, write the protection label the level expects into the payload, record at least the number of hooks overwritten and the overwrite size, and allocate an active hooked_malloc chunk in the heap allocator. The success flag follows; then reach the exit portal.",
  requiredSkill: "Hook Overwriting",
  objective: (s) => {
    const mallocHookValid = (s.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'b7e5c768';
    const freeHookValid = (s.libcBase || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'b7e5c770';
    const hookValueValid = (s.eip || '').toLowerCase().replace('0x', '').padStart(8, '0') === 'deadbeef';
    const relroLevelValid = (s.payload || '').toLowerCase().includes('full');
    const hookCountValid = s.sortValue1 >= 2;
    const overwriteSizeValid = s.sortValue2 === 8;
    const heapValid = s.heap.some((h: any) => h.id === 'hooked_malloc' && h.active === true);
    const hookSuccess = s.isAdmin === true;
    
    return mallocHookValid && freeHookValid && hookValueValid && relroLevelValid && hookCountValid && overwriteSizeValid && heapValid && hookSuccess;
  },
  hint: "The GOT is frozen, but libc hook pointers are not. Find both hook slots, redirect them to the same forged value, and show the hooked allocation firing.",
  tutorPersona: "argp & huku/The Art of Exploitation (Modern Glibc Heap): When the front door is locked, find the service entrance. History: 2001 - RELRO introduced in GNU toolchain (binutils, ld). Motivation: Prevent GOT overwrites (common exploitation technique in 1990s-2000s). Partial RELRO: .got.plt writable (lazy binding), .got read-only. Full RELRO: Entire GOT read-only after relocation (gcc -Wl,-z,relro,-z,now). 2003 - Format string + GOT overwrite attacks widespread. Overwrit got[strcpy] → system() → RCE. RELRO deployment begins in security-critical software. 2004 - Fedora Core enables RELRO by default. RHEL follows. Debian/Ubuntu adopt gradually. 2005 - 'The Malloc Maleficarum' (Phantasmal Phantasmagoria, Bugtraq). Heap exploitation techniques including hook overwriting where __malloc_hook, __free_hook and __realloc_hook remain writable. 2009 - 'Malloc Des-Maleficarum' (blackngel, Phrack 66). Expanded heap techniques for modern glibc. 2007 - glibc malloc hooks documented for debugging (glibc manual). Purpose: Allow custom allocators, instrumentation, debugging tools (valgrind, electric fence). Side effect: Exploitation primitive when GOT locked. 2008 - First public exploits using hook overwrite (Phrack, various authors). Technique: Heap overflow → Overwrite __malloc_hook → Next malloc() call → Shellcode/ROP. 2009 - '__malloc_hook + heap feng shui' becomes standard exploitation pattern for RELRO binaries. 2010 - 'The House of Mind' (glibc 2.11 exploitation). Heap metadata corruption → Trigger malloc consolidation → Overwrite __malloc_hook during consolidation. 2011 - one_gadget concept emerges (single ROP gadget for execve). Search libc.so for gadget sequences: MOV RDI, ptr_to_binsh; XOR RSI,RSI; XOR RDX,RDX; CALL execve. Overwrite __malloc_hook with one_gadget address → Instant shell. 2012 - 'How2Heap' educational repository (shellphish). Demonstrates hook overwrite techniques: fastbin dup, unsafe unlink, house of force → all target hooks for RELRO bypass. 2013 - CTF exploitation shifts to hook overwrite (DEF CON CTF, HITCON, others). Challenges assume Full RELRO, require hook techniques. 2014 - '__free_hook vs __malloc_hook' debate. free() often easier to trigger (free user-controlled pointer). __realloc_hook also viable (realloc internally calls malloc/free). 2015 - Android exploitation (Stagefright, Quadrooter). Bionic libc (Android's libc) lacks hooks initially → Later added for compatibility → Becomes attack surface. 2016 - glibc 2.24 hardens heap; 2017 - glibc 2.26 adds tcache. Metadata protection improves but hooks still writable (backward compatibility for debugging tools). 2017 - '__malloc_hook removal discussion' on glibc mailing lists. Proposal: Remove hooks, breaking valgrind/sanitizers but improving security. Rejected due to ecosystem dependence. 2019 - 'House of Muney' (new heap technique for 2.27+). Uses largebin attack → Overwrite __malloc_hook via unsorted bin corruption. 2020 - glibc 2.32 adds Safe-Linking (XOR encoding of FD pointers in tcache/fastbin) and deprecates malloc hooks (marked obsolete). __malloc_hook/free_hook/realloc_hook still present but warning added. Future removal planned (breaks old debuggers). 2021 - 'House of Banana' (FILE stream exploitation). Alternative to hooks: Overwrite _IO_FILE structures → fflush/fclose → FSOP (File Stream Oriented Programming) → RCE. 2021 - glibc 2.34 removes hooks entirely (major version, breaking change). Exploitation shifts to FILE exploitation, vtable hijacking, TLS structure overwrites. Old binaries (linked to glibc <2.34) still vulnerable. 2023 - Ubuntu 22.04+ (glibc 2.35) hook-free. New techniques: __printf_function_table overwrite, environ overwrite, TLS corruption. Still vulnerable: Embedded systems (glibc 2.17-2.31 widespread), legacy servers, statically-linked old glibc. Exploitation flow: Info leak (heap address, libc base for ASLR defeat) → Heap corruption (overflow, UAF, double-free) → Overwrite __malloc_hook (with one_gadget, system, magic gadget) → Trigger malloc (allocate new chunk, often via program logic) → Hook called → Shellcode/gadget executes → Shell/RCE. one_gadget tool: Automated search for one-shot RCE gadgets in libc. Usage: one_gadget libc.so.6 → Lists gadget offsets + constraints (e.g., [rsp+0x30] == NULL). Choose gadget matching program state → Overwrite hook → Win. Modern alternatives to hooks (glibc 2.34+): TLS structures (thread-local storage, writable), GOT in libraries (dlopen'd libraries may have writable GOT if not FULL RELRO), __printf_function_table (custom printf handlers), _IO_FILE vtables (FSOP, virtual function tables for FILE), LD_PRELOAD hooks (if writable, rare), Stack canary (__stack_chk_guard overwrite, limited use). Key insight: Mitigations create new attack surface. RELRO locked GOT → Shifted attacks to hooks. Hooks removed → Shifted to FILE streams, TLS, vtables. Defense is evolution, exploitation adapts. The game continues.",
  memoryLayout: [
    { key: 'baseAddress', label: 'MALLOC_HOOK', type: 'pointer', offset: 0x0 },
    { key: 'libcBase', label: 'FREE_HOOK', type: 'pointer', offset: 0x4 },
    { key: 'eip', label: 'HOOK_VALUE', type: 'pointer', offset: 0x8 },
    { key: 'sortValue1', label: 'HOOK_COUNT', type: 'int', offset: 0x10 },
    { key: 'sortValue2', label: 'OVERWRITE_SIZE', type: 'int', offset: 0x14 },
    { key: 'payload', label: 'RELRO_LEVEL', type: 'string', offset: 0x100 },
    { key: 'isAdmin', label: 'HOOK_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    baseAddress: '00000000',
    libcBase: '00000000',
    eip: '00000000',
    sortValue1: 0,
    sortValue2: 0,
    payload: '',
    isAdmin: false,
    relroLevel: 'FULL',
    heap: []
  },
  update: (s) => {
    const mallocHook = parseInt((s.baseAddress || '00000000').replace('0x', ''), 16);
    const freeHook = parseInt((s.libcBase || '00000000').replace('0x', ''), 16);
    const hookValue = parseInt((s.eip || '00000000').replace('0x', ''), 16);
    
    const expectedMallocHook = 0xB7E5C768;
    const expectedFreeHook = 0xB7E5C770;
    const expectedValue = 0xDEADBEEF;
    
    const updates: any = {};
    
    const mallocCorrect = mallocHook === expectedMallocHook;
    const freeCorrect = freeHook === expectedFreeHook;
    const valueCorrect = hookValue === expectedValue;
    const relroFull = (s.payload || '').toLowerCase().includes('full');
    const hookCount = s.sortValue1 >= 2;
    const overwriteSize = s.sortValue2 === 8;
    const heapAlloc = s.heap.some((h: any) => h.id === 'hooked_malloc' && h.active === true);
    
    if (mallocCorrect && freeCorrect && valueCorrect && relroFull && hookCount && overwriteSize && heapAlloc) {
      updates.isAdmin = true;
    }
    
    return updates;
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
