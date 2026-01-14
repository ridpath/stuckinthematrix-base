export interface BotLesson {
  id: string;
  category: 'buffer_overflow' | 'assembly' | 'reverse_engineering' | 'networking' | 'cryptography' | 'exploitation' | 'forensics' | 'web_security' | 'malware' | 'general';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  level?: number;
  message: string;
  bot: string;
  personality: 'educational' | 'aggressive' | 'sarcastic' | 'historical' | 'mentor';
  keywords?: string[];
}

export interface BotPersonality {
  name: string;
  style: 'educational' | 'aggressive' | 'sarcastic' | 'historical' | 'mentor' | 'party' | 'drunk' | 'chaotic';
  expertise: string[];
  messageFrequency: number;
  canGetDrunk?: boolean;
}

export const BOT_PERSONALITIES: Record<string, BotPersonality> = {
  'Overfien': {
    name: 'Overfien',
    style: 'mentor',
    expertise: ['buffer_overflow', 'exploitation', 'assembly'],
    messageFrequency: 0.3
  },
  'Vulgar': {
    name: 'Vulgar',
    style: 'aggressive',
    expertise: ['reverse_engineering', 'malware', 'cryptography'],
    messageFrequency: 0.25
  },
  'AlephOne': {
    name: 'AlephOne',
    style: 'educational',
    expertise: ['buffer_overflow', 'exploitation'],
    messageFrequency: 0.2
  },
  'elfmaster': {
    name: 'elfmaster',
    style: 'educational',
    expertise: ['reverse_engineering', 'assembly'],
    messageFrequency: 0.2
  },
  'jduck': {
    name: 'jduck',
    style: 'sarcastic',
    expertise: ['exploitation', 'buffer_overflow'],
    messageFrequency: 0.15
  },
  'The_Mentor': {
    name: 'The_Mentor',
    style: 'historical',
    expertise: ['general', 'cryptography'],
    messageFrequency: 0.1
  },
  'fogame': {
    name: 'fogame',
    style: 'educational',
    expertise: ['forensics', 'web_security'],
    messageFrequency: 0.15
  },
  'Schneier': {
    name: 'Schneier',
    style: 'educational',
    expertise: ['cryptography', 'general'],
    messageFrequency: 0.15
  },
  'DarkTangent': {
    name: 'DarkTangent',
    style: 'party',
    expertise: ['general', 'social'],
    messageFrequency: 0.2,
    canGetDrunk: true
  },
  'Dual_Core': {
    name: 'Dual_Core',
    style: 'party',
    expertise: ['music', 'culture'],
    messageFrequency: 0.15,
    canGetDrunk: true
  },
  'YTCracker': {
    name: 'YTCracker',
    style: 'party',
    expertise: ['music', 'culture'],
    messageFrequency: 0.15,
    canGetDrunk: true
  },
  'Phreak_Nic': {
    name: 'Phreak_Nic',
    style: 'chaotic',
    expertise: ['phreaking', 'stories'],
    messageFrequency: 0.18,
    canGetDrunk: true
  },
  'Warez_Dood': {
    name: 'Warez_Dood',
    style: 'chaotic',
    expertise: ['piracy', 'bbs'],
    messageFrequency: 0.12,
    canGetDrunk: true
  },
  'Script_Kiddie': {
    name: 'Script_Kiddie',
    style: 'chaotic',
    expertise: ['chaos', 'memes'],
    messageFrequency: 0.1,
    canGetDrunk: false
  }
};

export const IRC_BOT_LESSONS: BotLesson[] = [
  {
    id: 'bo_001',
    category: 'buffer_overflow',
    difficulty: 'beginner',
    level: 1,
    message: 'Buffer overflow 101: When you write beyond the boundary of an allocated buffer, you can overwrite adjacent memory. This is the foundation of exploitation.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['buffer', 'overflow', 'basics']
  },
  {
    id: 'bo_002',
    category: 'buffer_overflow',
    difficulty: 'beginner',
    level: 1,
    message: 'The stack grows downward on x86. PUSH decreases ESP, POP increases it. Understanding this is critical for stack-based exploits.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['stack', 'esp', 'x86']
  },
  {
    id: 'bo_003',
    category: 'buffer_overflow',
    difficulty: 'beginner',
    level: 2,
    message: 'A buffer is just a contiguous block of memory. When you overflow it, you overwrite whatever comes after it in memory.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['buffer', 'memory', 'overflow']
  },
  {
    id: 'bo_004',
    category: 'buffer_overflow',
    difficulty: 'beginner',
    level: 3,
    message: 'strcpy(), gets(), sprintf() - these functions dont check buffer bounds. Theyre the classic culprits in buffer overflows.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['strcpy', 'gets', 'unsafe']
  },
  {
    id: 'bo_005',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 5,
    message: 'The return address is stored on the stack. If you can overwrite it with an address of your choosing, you control execution flow.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['return', 'address', 'control', 'eip']
  },
  {
    id: 'bo_006',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 7,
    message: 'EIP (Extended Instruction Pointer) on x86 holds the address of the next instruction. Hijacking EIP means hijacking execution.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['eip', 'instruction', 'pointer']
  },
  {
    id: 'bo_007',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 10,
    message: 'Bad characters (null bytes, newlines, carriage returns) can terminate your payload prematurely. Always test for them.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['bad', 'characters', 'null', 'byte']
  },
  {
    id: 'bo_008',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 12,
    message: 'Calculate the offset to EIP using pattern_create and pattern_offset. Precision is everything in exploitation.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['offset', 'pattern', 'eip']
  },
  {
    id: 'bo_009',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 15,
    message: 'A NOP sled (\\x90) increases your landing area. It gives your shellcode multiple entry points.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['nop', 'sled', 'shellcode']
  },
  {
    id: 'bo_010',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 18,
    message: 'Shellcode is position-independent machine code that executes arbitrary commands. Usually spawns a shell, hence the name.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['shellcode', 'shell', 'payload']
  },
  {
    id: 'bo_011',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 20,
    message: 'JMP ESP is a classic technique. Find a JMP ESP gadget, overwrite EIP with its address, and let ESP point to your shellcode.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['jmp', 'esp', 'gadget']
  },
  {
    id: 'bo_012',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 22,
    message: 'ASLR randomizes memory addresses. Defeating it requires information leaks or partial overwrites.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['aslr', 'randomization', 'bypass']
  },
  {
    id: 'bo_013',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 25,
    message: 'Stack canaries are random values placed before the return address. If theyre overwritten, the program terminates. Leak them or avoid them.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['canary', 'stack', 'protection']
  },
  {
    id: 'bo_014',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 28,
    message: 'DEP/NX marks the stack as non-executable. You cant run shellcode directly. Use ROP (Return Oriented Programming) instead.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['dep', 'nx', 'rop']
  },
  {
    id: 'bo_015',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 30,
    message: 'ROP chains use existing code gadgets (small instruction sequences ending in RET) to build arbitrary behavior.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['rop', 'gadgets', 'chain']
  },
  {
    id: 'bo_016',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 35,
    message: 'Heap overflows target dynamically allocated memory. They can corrupt heap metadata like chunk headers.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['heap', 'overflow', 'malloc']
  },
  {
    id: 'bo_017',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 38,
    message: 'Use-after-free: accessing freed memory can lead to arbitrary code execution if you can control the freed chunk.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['use', 'after', 'free', 'heap']
  },
  {
    id: 'bo_018',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 40,
    message: 'Format string vulnerabilities (printf with user input) can leak stack memory or write arbitrary values.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['format', 'string', 'printf']
  },
  {
    id: 'bo_019',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 42,
    message: 'Integer overflows can wrap around and cause unexpected buffer sizes. 0xFFFFFFFF + 1 = 0x00000000.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['integer', 'overflow', 'wrap']
  },
  {
    id: 'bo_020',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 45,
    message: 'Full RELRO makes the GOT read-only. You cant overwrite function pointers. Find another primitive.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['relro', 'got', 'protection']
  },

  {
    id: 'asm_001',
    category: 'assembly',
    difficulty: 'beginner',
    level: 1,
    message: 'MOV moves data. MOV EAX, EBX copies the value in EBX to EAX. Simple but fundamental.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['mov', 'assembly', 'register']
  },
  {
    id: 'asm_002',
    category: 'assembly',
    difficulty: 'beginner',
    level: 2,
    message: 'PUSH decrements the stack pointer and places a value on the stack. POP does the reverse.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['push', 'pop', 'stack']
  },
  {
    id: 'asm_003',
    category: 'assembly',
    difficulty: 'beginner',
    level: 3,
    message: 'CALL pushes the return address onto the stack and jumps to a function. RET pops it and returns.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['call', 'ret', 'function']
  },
  {
    id: 'asm_004',
    category: 'assembly',
    difficulty: 'beginner',
    level: 4,
    message: 'JMP is an unconditional jump. JE, JNE, JZ, JNZ are conditional jumps based on flags.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['jmp', 'jump', 'conditional']
  },
  {
    id: 'asm_005',
    category: 'assembly',
    difficulty: 'intermediate',
    level: 6,
    message: 'ADD, SUB, MUL, DIV - arithmetic operations. Watch out for overflow flags after operations.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['add', 'sub', 'arithmetic']
  },
  {
    id: 'asm_006',
    category: 'assembly',
    difficulty: 'intermediate',
    level: 8,
    message: 'XOR EAX, EAX zeros out EAX. Its more efficient than MOV EAX, 0. Common compiler optimization.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['xor', 'zero', 'optimization']
  },
  {
    id: 'asm_007',
    category: 'assembly',
    difficulty: 'intermediate',
    level: 10,
    message: 'LEA (Load Effective Address) calculates an address without dereferencing. Useful for pointer arithmetic.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['lea', 'address', 'pointer']
  },
  {
    id: 'asm_008',
    category: 'assembly',
    difficulty: 'intermediate',
    level: 12,
    message: 'The FLAGS register holds status bits: ZF (zero), CF (carry), SF (sign), OF (overflow). Essential for conditionals.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['flags', 'zf', 'cf', 'conditional']
  },
  {
    id: 'asm_009',
    category: 'assembly',
    difficulty: 'advanced',
    level: 15,
    message: 'CMP subtracts two values and sets flags but doesnt store the result. Use it before conditional jumps.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['cmp', 'compare', 'flags']
  },
  {
    id: 'asm_010',
    category: 'assembly',
    difficulty: 'advanced',
    level: 18,
    message: 'TEST performs a bitwise AND and sets flags. TEST EAX, EAX checks if EAX is zero.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['test', 'bitwise', 'and']
  },
  {
    id: 'asm_011',
    category: 'assembly',
    difficulty: 'advanced',
    level: 20,
    message: 'SHL and SHR shift bits left and right. SHL by 1 multiplies by 2, SHR by 1 divides by 2.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['shl', 'shr', 'shift', 'multiply']
  },
  {
    id: 'asm_012',
    category: 'assembly',
    difficulty: 'advanced',
    level: 22,
    message: 'LOOP decrements ECX and jumps if ECX != 0. Classic loop construction in assembly.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['loop', 'ecx', 'iteration']
  },
  {
    id: 'asm_013',
    category: 'assembly',
    difficulty: 'expert',
    level: 25,
    message: 'MOVSX and MOVZX move with sign/zero extension. Critical when working with different data sizes.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['movsx', 'movzx', 'extension']
  },
  {
    id: 'asm_014',
    category: 'assembly',
    difficulty: 'expert',
    level: 28,
    message: 'REP prefixes repeat string operations (MOVSB, STOSB, etc.) ECX times. Efficient for memory operations.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['rep', 'string', 'movsb']
  },
  {
    id: 'asm_015',
    category: 'assembly',
    difficulty: 'expert',
    level: 30,
    message: 'CMOV (conditional move) executes only if a condition is true. Avoids branch misprediction penalties.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['cmov', 'conditional', 'branch']
  },
  {
    id: 'asm_016',
    category: 'assembly',
    difficulty: 'expert',
    level: 35,
    message: 'Calling conventions: cdecl (caller cleans), stdcall (callee cleans), fastcall (registers). Know your ABI.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['calling', 'convention', 'cdecl', 'stdcall']
  },
  {
    id: 'asm_017',
    category: 'assembly',
    difficulty: 'expert',
    level: 38,
    message: 'SIMD instructions (SSE, AVX) operate on multiple data elements in parallel. Modern CPUs love them.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['simd', 'sse', 'avx', 'parallel']
  },
  {
    id: 'asm_018',
    category: 'assembly',
    difficulty: 'expert',
    level: 40,
    message: 'RDTSC reads the timestamp counter. Useful for timing attacks and performance measurement.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['rdtsc', 'timing', 'counter']
  },
  {
    id: 'asm_019',
    category: 'assembly',
    difficulty: 'expert',
    level: 42,
    message: 'INT 0x80 (Linux) and SYSENTER/SYSCALL (modern) trigger system calls. Gateway to the kernel.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['int', 'syscall', 'kernel']
  },
  {
    id: 'asm_020',
    category: 'assembly',
    difficulty: 'expert',
    level: 45,
    message: 'Inline assembly in C: __asm__("instructions"). Mixing high and low level for maximum control.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['inline', 'assembly', 'asm', 'c']
  },

  {
    id: 're_001',
    category: 'reverse_engineering',
    difficulty: 'beginner',
    level: 1,
    message: 'Reverse engineering is the process of analyzing a binary to understand its functionality without source code.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['reverse', 'engineering', 'binary']
  },
  {
    id: 're_002',
    category: 'reverse_engineering',
    difficulty: 'beginner',
    level: 2,
    message: 'Static analysis examines code without running it. Tools: IDA Pro, Ghidra, radare2, Binary Ninja.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['static', 'analysis', 'ida', 'ghidra']
  },
  {
    id: 're_003',
    category: 'reverse_engineering',
    difficulty: 'beginner',
    level: 3,
    message: 'Dynamic analysis runs the program and observes behavior. Tools: OllyDbg, x64dbg, gdb, WinDbg.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['dynamic', 'analysis', 'debugger', 'ollydbg']
  },
  {
    id: 're_004',
    category: 'reverse_engineering',
    difficulty: 'intermediate',
    level: 5,
    message: 'The entry point (OEP - Original Entry Point) is where execution begins. Packers hide it.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['oep', 'entry', 'point', 'packer']
  },
  {
    id: 're_005',
    category: 'reverse_engineering',
    difficulty: 'intermediate',
    level: 7,
    message: 'Strings are goldmines. Error messages, function names, URLs - they reveal program behavior.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['strings', 'binary', 'analysis']
  },
  {
    id: 're_006',
    category: 'reverse_engineering',
    difficulty: 'intermediate',
    level: 10,
    message: 'Cross-references (xrefs) show where a function or data is used. Essential for understanding code flow.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['xref', 'cross', 'reference', 'ida']
  },
  {
    id: 're_007',
    category: 'reverse_engineering',
    difficulty: 'advanced',
    level: 15,
    message: 'Code obfuscation techniques: control flow flattening, opaque predicates, dead code insertion, virtualization.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['obfuscation', 'control', 'flow', 'flatten']
  },
  {
    id: 're_008',
    category: 'reverse_engineering',
    difficulty: 'advanced',
    level: 18,
    message: 'Anti-debugging tricks: IsDebuggerPresent(), PEB checks, timing checks, SEH exceptions, RDTSC.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['anti', 'debug', 'peb', 'timing']
  },
  {
    id: 're_009',
    category: 'reverse_engineering',
    difficulty: 'advanced',
    level: 20,
    message: 'Virtual machines (code virtualization) translate bytecode at runtime. Themida and VMProtect use this.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['vm', 'virtualization', 'themida', 'vmprotect']
  },
  {
    id: 're_010',
    category: 'reverse_engineering',
    difficulty: 'expert',
    level: 25,
    message: 'Symbolic execution explores all possible paths through a program. Tools: angr, Triton, KLEE.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['symbolic', 'execution', 'angr', 'triton']
  },
  {
    id: 're_011',
    category: 'reverse_engineering',
    difficulty: 'expert',
    level: 30,
    message: 'Taint analysis tracks how input data flows through a program. Critical for finding vulnerabilities.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['taint', 'analysis', 'data', 'flow']
  },
  {
    id: 're_012',
    category: 'reverse_engineering',
    difficulty: 'expert',
    level: 35,
    message: 'Decompilers attempt to recover source code from binaries. Hex-Rays, Ghidra decompiler, RetDec.',
    bot: 'elfmaster',
    personality: 'educational',
    keywords: ['decompiler', 'hexrays', 'ghidra', 'source']
  },
  {
    id: 're_013',
    category: 'reverse_engineering',
    difficulty: 'expert',
    level: 40,
    message: 'Firmware reverse engineering requires understanding embedded architectures: ARM, MIPS, RISC-V.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['firmware', 'embedded', 'arm', 'mips']
  },

  {
    id: 'net_001',
    category: 'networking',
    difficulty: 'beginner',
    level: 1,
    message: 'OSI model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['osi', 'model', 'layers']
  },
  {
    id: 'net_002',
    category: 'networking',
    difficulty: 'beginner',
    level: 2,
    message: 'TCP is connection-oriented and reliable. UDP is connectionless and fast. Choose based on your needs.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['tcp', 'udp', 'protocol']
  },
  {
    id: 'net_003',
    category: 'networking',
    difficulty: 'beginner',
    level: 3,
    message: 'The three-way handshake: SYN, SYN-ACK, ACK. This establishes a TCP connection.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['tcp', 'handshake', 'syn', 'ack']
  },
  {
    id: 'net_004',
    category: 'networking',
    difficulty: 'intermediate',
    level: 5,
    message: 'IP addresses are 32-bit (IPv4) or 128-bit (IPv6). Subnetting divides networks into smaller segments.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['ip', 'address', 'subnet', 'ipv4']
  },
  {
    id: 'net_005',
    category: 'networking',
    difficulty: 'intermediate',
    level: 7,
    message: 'ARP (Address Resolution Protocol) maps IP addresses to MAC addresses on a local network.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['arp', 'mac', 'address', 'protocol']
  },
  {
    id: 'net_006',
    category: 'networking',
    difficulty: 'intermediate',
    level: 10,
    message: 'DNS translates domain names to IP addresses. DNS poisoning can redirect traffic to malicious servers.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['dns', 'domain', 'poison', 'cache']
  },
  {
    id: 'net_007',
    category: 'networking',
    difficulty: 'advanced',
    level: 15,
    message: 'NAT (Network Address Translation) maps private IPs to public IPs. It complicates direct peer connections.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['nat', 'network', 'address', 'translation']
  },
  {
    id: 'net_008',
    category: 'networking',
    difficulty: 'advanced',
    level: 18,
    message: 'Wireshark captures and analyzes network traffic. Learn to filter: tcp.port == 80, ip.src == 192.168.1.1',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['wireshark', 'capture', 'filter', 'pcap']
  },
  {
    id: 'net_009',
    category: 'networking',
    difficulty: 'advanced',
    level: 20,
    message: 'TLS/SSL encrypts traffic. Certificate validation prevents man-in-the-middle attacks. Always verify certs.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['tls', 'ssl', 'encryption', 'certificate']
  },
  {
    id: 'net_010',
    category: 'networking',
    difficulty: 'expert',
    level: 25,
    message: 'Port scanning: SYN scan (half-open), Connect scan (full), FIN/NULL/Xmas scans (stealth). Nmap is king.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['port', 'scan', 'nmap', 'syn']
  },
  {
    id: 'net_011',
    category: 'networking',
    difficulty: 'expert',
    level: 30,
    message: 'BGP (Border Gateway Protocol) routes internet traffic between autonomous systems. BGP hijacking is a real threat.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['bgp', 'routing', 'hijack', 'autonomous']
  },
  {
    id: 'net_012',
    category: 'networking',
    difficulty: 'expert',
    level: 35,
    message: 'MPLS (Multiprotocol Label Switching) speeds up packet forwarding using labels instead of IP lookups.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['mpls', 'label', 'switching', 'forwarding']
  },

  {
    id: 'crypto_001',
    category: 'cryptography',
    difficulty: 'beginner',
    level: 1,
    message: 'Cryptography is the science of securing information through encoding. Encryption transforms plaintext to ciphertext.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['crypto', 'encryption', 'plaintext', 'cipher']
  },
  {
    id: 'crypto_002',
    category: 'cryptography',
    difficulty: 'beginner',
    level: 2,
    message: 'Symmetric encryption uses the same key for encryption and decryption. AES, DES, 3DES are examples.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['symmetric', 'aes', 'des', 'key']
  },
  {
    id: 'crypto_003',
    category: 'cryptography',
    difficulty: 'beginner',
    level: 3,
    message: 'Asymmetric encryption uses a key pair: public (encrypt) and private (decrypt). RSA, ECC are examples.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['asymmetric', 'rsa', 'ecc', 'public', 'private']
  },
  {
    id: 'crypto_004',
    category: 'cryptography',
    difficulty: 'intermediate',
    level: 5,
    message: 'Hash functions are one-way: easy to compute, impossible to reverse. MD5, SHA-1, SHA-256.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['hash', 'md5', 'sha', 'one-way']
  },
  {
    id: 'crypto_005',
    category: 'cryptography',
    difficulty: 'intermediate',
    level: 7,
    message: 'Collision resistance: hard to find two inputs that hash to the same value. MD5 and SHA-1 are broken.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['collision', 'hash', 'broken', 'md5']
  },
  {
    id: 'crypto_006',
    category: 'cryptography',
    difficulty: 'intermediate',
    level: 10,
    message: 'XOR is reversible: A XOR B XOR B = A. Weak if key is reused or predictable.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['xor', 'reversible', 'key', 'reuse']
  },
  {
    id: 'crypto_007',
    category: 'cryptography',
    difficulty: 'advanced',
    level: 15,
    message: 'Block ciphers encrypt fixed-size blocks. Modes: ECB (insecure), CBC, CTR, GCM. Choose wisely.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['block', 'cipher', 'ecb', 'cbc', 'ctr']
  },
  {
    id: 'crypto_008',
    category: 'cryptography',
    difficulty: 'advanced',
    level: 18,
    message: 'Padding oracle attacks exploit CBC mode error messages to decrypt ciphertext byte by byte.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['padding', 'oracle', 'cbc', 'attack']
  },
  {
    id: 'crypto_009',
    category: 'cryptography',
    difficulty: 'advanced',
    level: 20,
    message: 'Diffie-Hellman key exchange allows two parties to establish a shared secret over an insecure channel.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['diffie', 'hellman', 'key', 'exchange']
  },
  {
    id: 'crypto_010',
    category: 'cryptography',
    difficulty: 'expert',
    level: 25,
    message: 'Side-channel attacks exploit physical implementation: timing, power consumption, electromagnetic emissions.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['side', 'channel', 'timing', 'power']
  },
  {
    id: 'crypto_011',
    category: 'cryptography',
    difficulty: 'expert',
    level: 30,
    message: 'Elliptic Curve Cryptography (ECC) offers equivalent security to RSA with smaller keys. Faster and more efficient.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['ecc', 'elliptic', 'curve', 'rsa']
  },
  {
    id: 'crypto_012',
    category: 'cryptography',
    difficulty: 'expert',
    level: 35,
    message: 'Post-quantum cryptography prepares for quantum computers that can break RSA and ECC. Lattice-based, hash-based, code-based.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['post', 'quantum', 'lattice', 'future']
  },

  {
    id: 'exp_001',
    category: 'exploitation',
    difficulty: 'beginner',
    level: 1,
    message: 'Exploitation is the art of turning a vulnerability into a working attack. It requires precision and creativity.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['exploitation', 'vulnerability', 'attack']
  },
  {
    id: 'exp_002',
    category: 'exploitation',
    difficulty: 'beginner',
    level: 3,
    message: 'A vulnerability is a weakness. An exploit is the code that takes advantage of it. Know the difference.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['vulnerability', 'exploit', 'weakness']
  },
  {
    id: 'exp_003',
    category: 'exploitation',
    difficulty: 'intermediate',
    level: 5,
    message: 'Fuzzing is automated testing with random or mutated inputs. AFL, libFuzzer, Honggfuzz are popular.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['fuzzing', 'afl', 'libfuzzer', 'testing']
  },
  {
    id: 'exp_004',
    category: 'exploitation',
    difficulty: 'intermediate',
    level: 8,
    message: 'Code coverage guides fuzzing. The more code paths you hit, the more bugs you find.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['coverage', 'fuzzing', 'code', 'path']
  },
  {
    id: 'exp_005',
    category: 'exploitation',
    difficulty: 'intermediate',
    level: 12,
    message: 'Exploitation primitives: arbitrary read, arbitrary write, control flow hijacking. Build from these.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['primitive', 'read', 'write', 'control']
  },
  {
    id: 'exp_006',
    category: 'exploitation',
    difficulty: 'advanced',
    level: 15,
    message: 'Information leaks bypass ASLR. Leak a libc address, calculate offset, profit.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['leak', 'aslr', 'libc', 'bypass']
  },
  {
    id: 'exp_007',
    category: 'exploitation',
    difficulty: 'advanced',
    level: 20,
    message: 'ret2libc: bypass DEP by returning to existing library functions like system() or execve().',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['ret2libc', 'dep', 'bypass', 'system']
  },
  {
    id: 'exp_008',
    category: 'exploitation',
    difficulty: 'advanced',
    level: 25,
    message: 'SROP (Sigreturn-Oriented Programming) uses the sigreturn syscall to control all registers.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['srop', 'sigreturn', 'syscall', 'registers']
  },
  {
    id: 'exp_009',
    category: 'exploitation',
    difficulty: 'expert',
    level: 30,
    message: 'Kernel exploits target the OS itself. Ring 0 access means complete system control.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['kernel', 'ring0', 'privilege', 'escalation']
  },
  {
    id: 'exp_010',
    category: 'exploitation',
    difficulty: 'expert',
    level: 35,
    message: 'Sandbox escapes break out of restricted environments: browsers, VMs, containers. Multi-stage attacks.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['sandbox', 'escape', 'browser', 'vm']
  },
  {
    id: 'exp_011',
    category: 'exploitation',
    difficulty: 'expert',
    level: 40,
    message: 'Zero-click exploits require no user interaction. The holy grail of exploitation. iMessage, WhatsApp, SMS.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['zero', 'click', 'exploit', 'remote']
  },

  {
    id: 'web_001',
    category: 'web_security',
    difficulty: 'beginner',
    level: 1,
    message: 'SQL injection: User input is inserted into SQL queries without sanitization. Use parameterized queries.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['sql', 'injection', 'sqli', 'database']
  },
  {
    id: 'web_002',
    category: 'web_security',
    difficulty: 'beginner',
    level: 2,
    message: 'XSS (Cross-Site Scripting): Injecting JavaScript into web pages. Reflected, Stored, DOM-based types.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['xss', 'cross', 'site', 'scripting', 'javascript']
  },
  {
    id: 'web_003',
    category: 'web_security',
    difficulty: 'beginner',
    level: 3,
    message: 'CSRF (Cross-Site Request Forgery): Tricks authenticated users into performing unwanted actions.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['csrf', 'cross', 'site', 'request', 'forgery']
  },
  {
    id: 'web_004',
    category: 'web_security',
    difficulty: 'intermediate',
    level: 5,
    message: 'Command injection: Executing arbitrary system commands through vulnerable parameters. Sanitize inputs!',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['command', 'injection', 'rce', 'system']
  },
  {
    id: 'web_005',
    category: 'web_security',
    difficulty: 'intermediate',
    level: 8,
    message: 'SSRF (Server-Side Request Forgery): Making the server perform requests on your behalf. Access internal services.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['ssrf', 'server', 'request', 'forgery']
  },
  {
    id: 'web_006',
    category: 'web_security',
    difficulty: 'intermediate',
    level: 12,
    message: 'XXE (XML External Entity): Exploiting XML parsers to read files or perform SSRF. Disable external entities.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['xxe', 'xml', 'external', 'entity']
  },
  {
    id: 'web_007',
    category: 'web_security',
    difficulty: 'advanced',
    level: 15,
    message: 'Deserialization attacks: Untrusted data is deserialized, leading to RCE. Java, Python, PHP all vulnerable.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['deserialization', 'rce', 'java', 'pickle']
  },
  {
    id: 'web_008',
    category: 'web_security',
    difficulty: 'advanced',
    level: 20,
    message: 'Race conditions in web apps: TOCTOU (Time-of-Check to Time-of-Use). Exploit timing windows.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['race', 'condition', 'toctou', 'timing']
  },
  {
    id: 'web_009',
    category: 'web_security',
    difficulty: 'expert',
    level: 25,
    message: 'Prototype pollution in JavaScript: Modifying Object.prototype affects all objects. Leads to security bypasses.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['prototype', 'pollution', 'javascript', 'bypass']
  },
  {
    id: 'web_010',
    category: 'web_security',
    difficulty: 'expert',
    level: 30,
    message: 'HTTP request smuggling: Exploiting disagreements between proxies and backends in request parsing.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['http', 'request', 'smuggling', 'proxy']
  },

  {
    id: 'general_001',
    category: 'general',
    difficulty: 'beginner',
    level: 1,
    message: 'Security is a mindset, not a feature. Always assume breach, minimize trust, verify everything.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['security', 'mindset', 'trust', 'verify']
  },
  {
    id: 'general_002',
    category: 'general',
    difficulty: 'beginner',
    level: 2,
    message: 'Defense in depth: Multiple layers of security controls. If one fails, others still protect.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['defense', 'depth', 'layers', 'controls']
  },
  {
    id: 'general_003',
    category: 'general',
    difficulty: 'beginner',
    level: 3,
    message: 'Privilege escalation: Moving from low to high privileges. Vertical (user to admin) or horizontal (user to user).',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['privilege', 'escalation', 'admin', 'root']
  },
  {
    id: 'general_004',
    category: 'general',
    difficulty: 'intermediate',
    level: 5,
    message: 'The weakest link is often the human. Social engineering exploits psychology, not technology.',
    bot: 'The_Mentor',
    personality: 'historical',
    keywords: ['social', 'engineering', 'human', 'psychology']
  },
  {
    id: 'general_005',
    category: 'general',
    difficulty: 'intermediate',
    level: 8,
    message: 'OSINT (Open Source Intelligence): Gathering information from public sources. Google, social media, DNS records.',
    bot: 'fogame',
    personality: 'educational',
    keywords: ['osint', 'intelligence', 'reconnaissance', 'public']
  },
  {
    id: 'general_006',
    category: 'general',
    difficulty: 'intermediate',
    level: 12,
    message: 'Red team attacks, blue team defends, purple team combines both. Know your role.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['red', 'team', 'blue', 'purple', 'defense']
  },
  {
    id: 'general_007',
    category: 'general',
    difficulty: 'advanced',
    level: 15,
    message: 'APT (Advanced Persistent Threat): Sophisticated, long-term targeted attacks. Nation-state level.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['apt', 'advanced', 'persistent', 'threat', 'nation']
  },
  {
    id: 'general_008',
    category: 'general',
    difficulty: 'advanced',
    level: 20,
    message: 'Threat modeling: Identify assets, threats, vulnerabilities, and countermeasures. STRIDE, DREAD frameworks.',
    bot: 'Schneier',
    personality: 'educational',
    keywords: ['threat', 'modeling', 'stride', 'dread']
  },
  {
    id: 'general_009',
    category: 'general',
    difficulty: 'expert',
    level: 25,
    message: 'Responsible disclosure: Report vulnerabilities to vendors privately, give them time to patch before going public.',
    bot: 'The_Mentor',
    personality: 'historical',
    keywords: ['disclosure', 'responsible', 'ethics', 'vendor']
  },
  {
    id: 'general_010',
    category: 'general',
    difficulty: 'expert',
    level: 30,
    message: 'Bug bounty programs reward security researchers for finding vulnerabilities. HackerOne, Bugcrowd, Synack.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['bug', 'bounty', 'hackerone', 'reward']
  },

  {
    id: 'hint_001',
    category: 'buffer_overflow',
    difficulty: 'beginner',
    level: 31,
    message: 'Level 31 hint: Look for the vulnerable function that doesnt check buffer bounds. Overflow the local buffer.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '31', 'hint', 'buffer', 'overflow']
  },
  {
    id: 'hint_002',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 32,
    message: 'Level 32 hint: Use the fuzzer to find the exact offset to EIP. Bad chars: \\x00 \\x0a \\x0d',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '32', 'hint', 'fuzzer', 'offset']
  },
  {
    id: 'hint_003',
    category: 'buffer_overflow',
    difficulty: 'intermediate',
    level: 33,
    message: 'Level 33 hint: Craft a payload with [padding][return_address][NOP_sled][shellcode]',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '33', 'hint', 'payload', 'shellcode']
  },
  {
    id: 'hint_004',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 34,
    message: 'Level 34 hint: Find a JMP ESP gadget. Overwrite EIP with its address. Place shellcode after return address.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '34', 'hint', 'jmp', 'esp']
  },
  {
    id: 'hint_005',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 35,
    message: 'Level 35 hint: ASLR randomizes addresses. Leak a memory address to calculate offsets.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '35', 'hint', 'aslr', 'leak']
  },
  {
    id: 'hint_006',
    category: 'buffer_overflow',
    difficulty: 'advanced',
    level: 36,
    message: 'Level 36 hint: The stack canary is at a known offset. Leak it using a format string or partial overwrite.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['level', '36', 'hint', 'canary', 'leak']
  },
  {
    id: 'hint_007',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 37,
    message: 'Level 37 hint: DEP prevents shellcode execution. Build a ROP chain to call mprotect() or VirtualProtect().',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '37', 'hint', 'dep', 'rop']
  },
  {
    id: 'hint_008',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 38,
    message: 'Level 38 hint: Bypass the canary by leaking it first, then including the leaked value in your overflow.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['level', '38', 'hint', 'canary', 'bypass']
  },
  {
    id: 'hint_009',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 39,
    message: 'Level 39 hint: Format string bug. Use %n to write arbitrary values. %x to leak stack.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['level', '39', 'hint', 'format', 'string']
  },
  {
    id: 'hint_010',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 40,
    message: 'Level 40 hint: Heap spray fills memory with shellcode. Trigger the vulnerability to jump into sprayed region.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['level', '40', 'hint', 'heap', 'spray']
  },
  {
    id: 'hint_011',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 41,
    message: 'Level 41 hint: Use-after-free. Allocate object, free it, allocate controlled data in same spot, trigger use.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['level', '41', 'hint', 'use', 'after', 'free']
  },
  {
    id: 'hint_012',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 42,
    message: 'Level 42 hint: Integer overflow causes size wrap. Large value + 1 = small value. Bypass allocation checks.',
    bot: 'AlephOne',
    personality: 'educational',
    keywords: ['level', '42', 'hint', 'integer', 'overflow']
  },
  {
    id: 'hint_013',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 43,
    message: 'Level 43 hint: Build a ROP chain. Find gadgets: pop rdi; ret, pop rsi; ret, syscall; ret.',
    bot: 'jduck',
    personality: 'sarcastic',
    keywords: ['level', '43', 'hint', 'rop', 'gadgets']
  },
  {
    id: 'hint_014',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 44,
    message: 'Level 44 hint: JIT spray uses predictable JIT compilation output to place shellcode in executable memory.',
    bot: 'Vulgar',
    personality: 'aggressive',
    keywords: ['level', '44', 'hint', 'jit', 'spray']
  },
  {
    id: 'hint_015',
    category: 'buffer_overflow',
    difficulty: 'expert',
    level: 45,
    message: 'Level 45 hint: Full chain. Information leak -> ASLR bypass -> ROP chain -> arbitrary code execution.',
    bot: 'Overfien',
    personality: 'mentor',
    keywords: ['level', '45', 'hint', 'full', 'chain']
  }
];

export const AI_TUTOR_HINTS: Record<number, string[]> = {
  1: [
    'Try scanning for the admin flag in memory.',
    'The isAdmin value is probably stored as a boolean (0 or 1).',
    'Once you find it, change 0 to 1 using the hex editor.'
  ],
  2: [
    'Look for the nop flag. Its likely a boolean value.',
    'Scan for 0 or 1 in memory.',
    'Flip the bit to enable NOP mode.'
  ],
  3: [
    'Multiple values need to be modified. Use the memory scanner systematically.',
    'Look for the timer, health, and score values.',
    'Modify them one by one to meet the objectives.'
  ],
  5: [
    'This level requires precise stack manipulation.',
    'Pay attention to the order of values on the stack.',
    'Use PUSH and POP operations carefully.'
  ],
  10: [
    'Multi-stage exploit. Complete each gate in sequence.',
    'Each gate requires a different memory modification.',
    'Use the memory scanner to find the gate states.'
  ],
  15: [
    'Advanced memory manipulation required.',
    'Look for pointers and follow the chain.',
    'Modify the target address, not the pointer itself.'
  ],
  20: [
    'Code injection challenge.',
    'Find the injection point in memory.',
    'Craft your payload carefully to avoid crashes.'
  ],
  31: [
    'Your first buffer overflow. Find the vulnerable buffer.',
    'Overflow it to overwrite adjacent memory.',
    'The return address is your target.'
  ],
  32: [
    'Use the fuzzer to find the exact offset to EIP.',
    'Bad characters: \\x00 \\x0a \\x0d will truncate your payload.',
    'Test with different payload lengths.'
  ],
  33: [
    'Time to inject shellcode. Structure: [padding][ret][NOP][shellcode]',
    'NOP sled gives you a larger landing area.',
    'Make sure your return address points into the NOP sled.'
  ],
  34: [
    'Find a JMP ESP gadget in memory.',
    'Overwrite EIP with the gadgets address.',
    'Your shellcode goes right after the return address.'
  ],
  35: [
    'ASLR is enabled. You need an information leak.',
    'Leak a library address to calculate offsets.',
    'Use the leaked address to bypass randomization.'
  ],
  36: [
    'Stack canary protection is active.',
    'You need to leak the canary value first.',
    'Include the correct canary in your overflow payload.'
  ],
  37: [
    'DEP/NX prevents direct shellcode execution.',
    'Build a ROP chain to disable DEP or call system().',
    'Find gadgets using the exploit workshop.'
  ],
  38: [
    'Canary bypass required again, but this time its harder.',
    'Look for ways to leak the canary without crashing.',
    'Partial overwrites might help.'
  ],
  39: [
    'Format string vulnerability. %x leaks stack, %n writes.',
    'Calculate the offset to your target address.',
    'Use %n to write arbitrary values to memory.'
  ],
  40: [
    'Heap spray technique. Fill memory with repeated shellcode.',
    'Trigger the vulnerability to jump into the sprayed region.',
    'Precision matters less when memory is full of your payload.'
  ],
  41: [
    'Use-after-free exploitation.',
    'Free an object, then allocate your own data in the same spot.',
    'Trigger the dangling pointer to execute your code.'
  ],
  42: [
    'Integer overflow causes unexpected behavior.',
    'A large value plus a small value can wrap to zero.',
    'Use this to bypass size checks in allocations.'
  ],
  43: [
    'Advanced ROP chain construction.',
    'Find gadgets for pop rdi, pop rsi, syscall.',
    'Chain them to call execve("/bin/sh", NULL, NULL).'
  ],
  44: [
    'JIT spray exploits predictable compiler output.',
    'Craft input that generates shellcode-like instructions.',
    'Trigger JIT compilation and jump into the generated code.'
  ],
  45: [
    'The final challenge. Multi-stage exploitation.',
    '1. Information leak to defeat ASLR.',
    '2. Stack canary leak.',
    '3. ROP chain construction.',
    '4. Arbitrary code execution.',
    'Combine everything youve learned.'
  ]
};

export function getHintForLevel(level: number, hintIndex: number): string | null {
  const hints = AI_TUTOR_HINTS[level];
  if (!hints || hintIndex >= hints.length) return null;
  return hints[hintIndex];
}

export function getBotLessonsForLevel(level: number, count: number = 5): BotLesson[] {
  const levelLessons = IRC_BOT_LESSONS.filter(lesson => 
    lesson.level && lesson.level <= level && lesson.level >= level - 5
  );
  
  const generalLessons = IRC_BOT_LESSONS.filter(lesson => !lesson.level);
  
  const combined = [...levelLessons, ...generalLessons];
  
  const shuffled = combined.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getBotLessonByKeyword(keyword: string): BotLesson | null {
  const lessons = IRC_BOT_LESSONS.filter(lesson => 
    lesson.keywords && lesson.keywords.some(kw => kw.toLowerCase().includes(keyword.toLowerCase()))
  );
  
  if (lessons.length === 0) return null;
  return lessons[Math.floor(Math.random() * lessons.length)];
}

export function getProgressiveHint(level: number, timeElapsed: number, attemptsCount: number): string | null {
  const hints = AI_TUTOR_HINTS[level];
  if (!hints) return null;
  
  const timeThresholds = [120000, 300000, 600000];
  const attemptThresholds = [5, 10, 15];
  
  for (let i = 0; i < timeThresholds.length; i++) {
    if (timeElapsed >= timeThresholds[i] || attemptsCount >= attemptThresholds[i]) {
      return hints[Math.min(i, hints.length - 1)];
    }
  }
  
  return null;
}
