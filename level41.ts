
import { Level } from './types';

export const level41: Level = {
  id: 41,
  title: "Format String: The Spoken Word",
  description: "Format String Arbitrary Write: Memory manipulation via printf format specifiers. When printf(user_input) called without format string, attacker controls format specifiers. %x reads 4 bytes from stack, %s dereferences pointer, %n writes bytes-printed-so-far to address. Exploit primitive: printf('%08x.%08x.TARGET%n') → writes 16 (bytes printed) to TARGET address. Control write value via padding: printf('%256x%n') → writes 256 to target. Real attack: Leak addresses with %x/%p, calculate target offset on stack, use %n for arbitrary write. This level: Write to ADMIN_FLAG at specific memory address. Craft FORMAT_STR payload containing '%n', set TARGET_ADDR where to write, WRITE_VALUE how much to write (via padding), STACK_OFFSET which %x to use. Real exploits: Overwrite GOT entries, bypass stack canaries, modify return addresses. Use Hex Editor to craft precise format strings with padding.",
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
  hint: "Seven-stage format string arbitrary write exploitation. Stage 1: Set TARGET_ADDR (baseAddress, memory address to write, value: 0x08049A10 admin flag location). Stage 2: Set WRITE_VALUE (sortValue1 int, value to write via %n, range: 100-65535, padding controls this). Stage 3: Set STACK_OFFSET (sortValue2 int, position on stack for target address, value: 4-12). Stage 4: Craft FORMAT_STR (payload, must contain '%n' for write, example: '%256x%4$n' writes 256 to 4th stack arg). Stage 5: Calculate padding (to write desired value: '%NNNx%n' where NNN=desired value). Stage 6: Allocate heap object 'format_write' (SystemMonitor > Heap View, active=true, demonstrates write). Stage 7: Verify WRITE_SUCCESS → isAdmin=true. Use Hex Editor to craft: TARGET_ADDR(0x08049a10) + FORMAT('%256x%4$n'). Real exploit: printf('\\x10\\x9a\\x04\\x08' + '%256x%4$n') → writes 260 to 0x08049a10. Direct parameter access: %4$n writes to 4th stack parameter (faster than %x.%x.%x.%x.%n). Multiple writes: %n writes 4 bytes, %hn writes 2 bytes (short), %hhn writes 1 byte.",
  tutorPersona: "tf8/Exploiting Format String Vulnerabilities (Team Teso 2001): Words become weapons when the listener is vulnerable. History: 2000 - Format string vulnerabilities discovered independently by multiple researchers. ProFTPD, IRIX ftpd, wu-ftpd all vulnerable. Vulnerability pattern: syslog(buffer) instead of syslog('%s', buffer). User controls format string → reads/writes stack memory. 2001 - 'Exploiting Format String Vulnerabilities' (tf8, Team Teso, Phrack 59). Comprehensive guide: %x/%p for reads, %n for writes, %hn for short writes, direct parameter access (%4$x), GOT overwrite technique. Format specifiers: %d/%i (signed decimal), %u (unsigned decimal), %x (hex), %s (string), %p (pointer), %n (write bytes printed). Stack layout exploitation: printf(fmt, arg1, arg2, ...) → Format string on stack, arguments follow → %x reads args, %n writes to arg (interpreted as pointer). 2001 - CVE-2001-0717 (rpc.statd format string, remote root). Exploit: Send crafted RPC request → printf(user_string) → %n overwrites GOT entry → hijack execution → Remote shell. 2002 - Apache mod_ssl format string (CVE-2002-0082), remote code execution via SNI ServerName. Attack: Craft SSL ClientHello with format specifiers in server_name → printf(server_name) → %n overwrites return address. 2003 - ISAKMP format string vulnerabilities (IKE daemons), remote exploitation of VPN gateways. 2004 - Samba format string (CVE-2004-0882, remote root). Exploitation: Netbios name resolution triggers printf(hostname) → %n overwrites function pointer. 2005 - Sudo format string (CVE-2005-4158, local privilege escalation). Exploit: Craft username with format specifiers → sudo logs error with printf(username) → %n overwrites GOT → SUID escalation. 2006 - Format string defenses deployed: FORTIFY_SOURCE (GCC), compile-time printf format checking. -Wformat-security warns on non-literal format strings. 2007 - Microsoft Security Development Lifecycle bans printf with non-literal formats. Static analysis tools (Coverity, Fortify) detect format string bugs. 2008 - Format string attacks shift to client-side: PDF readers, Office parsers, browsers. 2009 - Adobe Reader format string (CVE-2009-0658), PDF JavaScript printf() vulnerability → RCE via malicious PDF. 2010 - glibc printf changes: %n disabled in writable segments (FORTIFY_SOURCE level 2). Bypass: Overwrite __printf_function_table or use other printf variants (sprintf, snprintf). 2011 - Nginx upload module format string (CVE-2011-4308), remote code execution. 2012 - Ruby on Rails format string (CVE-2012-3424), Log.error(user_input) → format string via Kernel.format(). 2013 - Android MasterKey vulnerability (CVE-2013-4787, ZIP filename format string → arbitrary file write). 2014 - Bash Shellshock overshadows format strings, but underlying printf bugs persist in parsers. 2015 - Adobe Flash format string (CVE-2015-0334, printf in ActionScript native code → RCE). 2016 - ImageMagick format string (ImageTragick related, MVG parser printf calls). 2017 - MikroTik RouterOS format string (CVE-2017-20149, SMB service printf → remote root, exploited by botnets). 2018 - Format string revival in IoT/embedded devices (routers, IP cameras, IoT hubs). Many custom printf implementations lack protections. 2019 - WhatsApp format string (unconfirmed, but VOIP stack had multiple vuln classes). 2020 - Zoom client format string (CVE-2020-6109, chat message printf → RCE, patched pre-disclosure). 2021 - sudo heap-based buffer overflow (CVE-2021-3156 Baron Samedit, not format string but adjacent printf misuse). 2022 - Python logging format string (CVE-2022-42919, %() format in logging module → info leak). 2023 - Format strings in LLM prompt injection (indirect: craft prompt with format-like tokens → leak model data, not traditional exploitation but related concept). Modern mitigations: Compile-time checks (GCC -Wformat, Clang -Wformat-security). FORTIFY_SOURCE (runtime checks, aborts on dangerous format calls). Position-independent executables (PIE + ASLR → need info leak before GOT overwrite). RELRO (FULL RELRO → GOT read-only, can't overwrite). Still vulnerable: Embedded devices, IoT, legacy systems, custom printf wrappers, parsers in C/C++, network daemons. Exploitation flow: Find printf(user_input) → Leak addresses (%x/%p to find stack layout, libc base, canaries) → Calculate target offset → Craft payload (target_addr + padding + %n) → Overwrite GOT/return address/function pointer → Redirect execution → ROP or shellcode. Advanced techniques: Direct parameter access (%4$n faster than %x.%x.%x.%x.%n), Short writes (%hn writes 2 bytes, %hhn writes 1 byte → precise control), Multiple writes (write 0xdeadbeef in 2 shorts: %hn twice with different offsets), Format string as DynELF (info leak primitive for ROP address resolution). Key insight: Format strings are interpreter bugs. Printf interprets format string as code. User-controlled format string → arbitrary read/write primitive → full memory control. Modern defenses strong but legacy code still vulnerable.",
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
