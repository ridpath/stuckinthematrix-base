
import { Level } from './types';

export const level41: Level = {
  id: 41,
  title: "Format String: The Spoken Word",
  description: "A printf call passes your input as the format string. Set the write target TARGET_ADDR (baseAddress) to the admin flag in the data segment, choose WRITE_VALUE (sortValue1) and STACK_OFFSET (sortValue2) within the allowed ranges, build a FORMAT_STR payload containing the write specifier, and allocate an active format_write chunk in the heap allocator. WRITE_SUCCESS (isAdmin) follows. Then reach the exit portal. Symbols: TARGET_ADDR, WRITE_VALUE, STACK_OFFSET, FORMAT_STR, heap.",
  requiredSkill: "Arbitrary Write",
  objective: (s) => {
    const formatStrValid = (s.payload || '').toLowerCase().includes('%n');
    const targetAddrValid = (s.baseAddress || '').toLowerCase().replace('0x', '').padStart(8, '0') === '08049a10';
    const writeValueValid = s.sortValue1 >= 100 && s.sortValue1 <= 65535;
    const stackOffsetValid = s.sortValue2 >= 4 && s.sortValue2 <= 12;
    const fmtLengthValid = (s.payload || '').length >= 10;
    const heapValid = s.heap.some((h: any) => h.id === 'format_write' && h.active === true);
    const writeSuccess = s.isAdmin === true;
    
    return formatStrValid && targetAddrValid && writeValueValid && stackOffsetValid && fmtLengthValid && heapValid && writeSuccess;
  },
  hint: "printf trusts its format string. Decide where to write, what count to write there, and which stack word points at your buffer.",
  tutorPersona: "tf8/Exploiting Format String Vulnerabilities (Team Teso 2001): Words become weapons when the listener is vulnerable. History: 2000 - Format string vulnerabilities discovered independently by multiple researchers. ProFTPD, IRIX ftpd, wu-ftpd all vulnerable. Vulnerability pattern: syslog(buffer) instead of syslog('%s', buffer). User controls format string → reads/writes stack memory. 2001 - 'Exploiting Format String Vulnerabilities' (tf8, Team Teso, Phrack 59). Comprehensive guide: %x/%p for reads, %n for writes, %hn for short writes, direct parameter access (%4$x), GOT overwrite technique. Format specifiers: %d/%i (signed decimal), %u (unsigned decimal), %x (hex), %s (string), %p (pointer), %n (write bytes printed). Stack layout exploitation: printf(fmt, arg1, arg2, ...) → Format string on stack, arguments follow → %x reads args, %n writes to arg (interpreted as pointer). 2001 - CVE-2001-0717 (rpc.statd format string, remote root). Exploit: Send crafted RPC request → printf(user_string) → %n overwrites GOT entry → hijack execution → Remote shell. 2002 - Apache mod_ssl session-cache buffer overflow (CVE-2002-0082), remote code execution through oversized session data; an adjacent server memory-safety bug, not a format string. 2003 - ISAKMP format string vulnerabilities (IKE daemons), remote exploitation of VPN gateways. 2004 - Samba QFILEPATHINFO heap overflow (CVE-2004-0882, remote code execution); not a format string, though Samba later had a genuine one in afsacls.so (CVE-2007-0454). 2005 - Sudo format string (CVE-2005-4158, local privilege escalation). Exploit: Craft username with format specifiers → sudo logs error with printf(username) → %n overwrites GOT → SUID escalation. 2006 - Format string defenses deployed: FORTIFY_SOURCE (GCC), compile-time printf format checking. -Wformat-security warns on non-literal format strings. 2007 - Microsoft Security Development Lifecycle bans printf with non-literal formats. Static analysis tools (Coverity, Fortify) detect format string bugs. 2008 - Format string attacks shift to client-side: PDF readers, Office parsers, browsers. 2009 - CVE-2009-0658: Adobe Reader JBIG2 memory-corruption issue triggered by a malicious PDF (not a format-string bug). 2010 - glibc printf changes: %n disabled in writable segments (FORTIFY_SOURCE level 2). Bypass: Overwrite __printf_function_table or use other printf variants (sprintf, snprintf). 2011 - Format-string bugs keep surfacing in network services and embedded management interfaces, usually caught by fuzzing or static analysis. 2012 - Ruby on Rails format string (CVE-2012-3424), Log.error(user_input) → format string via Kernel.format(). 2013 - Android MasterKey (CVE-2013-4787, duplicate ZIP entries bypass signature verification; a package-parser flaw, not a format string). 2014 - Bash Shellshock overshadows format strings, but underlying printf bugs persist in parsers. 2015 - Adobe Flash type confusion (CVE-2015-0334, ActionScript native code → RCE; a different memory-corruption class, not a format string). 2016 - ImageMagick format string (ImageTragick related, MVG parser printf calls). 2017 - Router, NAS and IP-camera management services remain a steady source of parser and format-string bugs; embedded firmware updates lag behind disclosure. 2018 - Format string revival in IoT/embedded devices (routers, IP cameras, IoT hubs). Many custom printf implementations lack protections. 2019 - WhatsApp format string (unconfirmed, but VOIP stack had multiple vuln classes). 2020 - Zoom chat Giphy path traversal (CVE-2020-6109, arbitrary file write; not a format string, but another trust-boundary failure in a client feature). 2021 - sudo heap-based buffer overflow (CVE-2021-3156 Baron Samedit, not format string but adjacent printf misuse). 2022 - Python multiprocessing forkserver local privilege escalation (CVE-2022-42919; not a format-string bug). 2023 - Format strings in LLM prompt injection (indirect: craft prompt with format-like tokens → leak model data, not traditional exploitation but related concept). Modern mitigations: Compile-time checks (GCC -Wformat, Clang -Wformat-security). FORTIFY_SOURCE (runtime checks, aborts on dangerous format calls). Position-independent executables (PIE + ASLR → need info leak before GOT overwrite). RELRO (FULL RELRO → GOT read-only, can't overwrite). Still vulnerable: Embedded devices, IoT, legacy systems, custom printf wrappers, parsers in C/C++, network daemons. Exploitation flow: Find printf(user_input) → Leak addresses (%x/%p to find stack layout, libc base, canaries) → Calculate target offset → Craft payload (target_addr + padding + %n) → Overwrite GOT/return address/function pointer → Redirect execution → ROP or shellcode. Advanced techniques: Direct parameter access (%4$n faster than %x.%x.%x.%x.%n), Short writes (%hn writes 2 bytes, %hhn writes 1 byte → precise control), Multiple writes (write 0xdeadbeef in 2 shorts: %hn twice with different offsets), Format string as DynELF (info leak primitive for ROP address resolution). Key insight: Format strings are interpreter bugs. Printf interprets format string as code. User-controlled format string → arbitrary read/write primitive → full memory control. Modern defenses strong but legacy code still vulnerable.",
  memoryLayout: [
    { key: 'baseAddress', label: 'TARGET_ADDR', type: 'pointer', offset: 0x0 },
    { key: 'sortValue1', label: 'WRITE_VALUE', type: 'int', offset: 0x4 },
    { key: 'sortValue2', label: 'STACK_OFFSET', type: 'int', offset: 0x8 },
    { key: 'libcBase', label: 'PRINTF_ADDR', type: 'pointer', offset: 0x10 },
    { key: 'eip', label: 'GOT_ENTRY', type: 'pointer', offset: 0x14 },
    { key: 'payload', label: 'FORMAT_STR', type: 'string', offset: 0x100 },
    { key: 'isAdmin', label: 'WRITE_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    baseAddress: '00000000',
    libcBase: 'B7E49020',
    eip: '08049000',
    sortValue1: 0,
    sortValue2: 0,
    payload: '',
    isAdmin: false,
    heap: []
  },
  update: (s) => {
    const targetAddr = parseInt((s.baseAddress || '00000000').replace('0x', ''), 16);
    const writeValue = s.sortValue1 || 0;
    const stackOffset = s.sortValue2 || 0;
    const formatStr = s.payload || '';
    
    const expectedTarget = 0x08049A10;
    
    const updates: any = {};
    
    const hasFormatWrite = formatStr.toLowerCase().includes('%n');
    const targetCorrect = targetAddr === expectedTarget;
    const writeInRange = writeValue >= 100 && writeValue <= 65535;
    const offsetCorrect = stackOffset >= 4 && stackOffset <= 12;
    const payloadValid = formatStr.length >= 10 && hasFormatWrite;
    const heapAlloc = s.heap.some((h: any) => h.id === 'format_write' && h.active === true);
    
    if (targetCorrect && writeInRange && offsetCorrect && payloadValid && heapAlloc) {
      updates.isAdmin = true;
    }
    
    return updates;
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
