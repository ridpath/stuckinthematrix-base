
import { Level } from './types';

export const level32: Level = {
  id: 32,
  title: "EIP Hijacking: Return Address Overwrite Engineering",
  description: "There is no canary in this frame. The buffer is followed directly by saved EBP and the return address. Fill BUFFER_SIZE (sortValue1), PAYLOAD_LENGTH (sortValue2) to exactly the return-address offset given by the layout, and RETURN_ADDR (eip) with the win function address from the disassembly; let OVERFLOW_VALID (debugDetected) and EXPLOIT_SUCCESS (isAdmin) derive. Then reach the exit portal. Symbols: BUFFER_SIZE, PAYLOAD_LENGTH, RETURN_ADDR, OVERFLOW_VALID, EXPLOIT_SUCCESS.",
  requiredSkill: "EIP Hijacking + Return Address Overwrite",
  objective: (s) => {
    const bufferSizeValid = s.sortValue1 === 72;
    const payloadLengthValid = s.sortValue2 === 76;
    const ebpVal = s.health || 0;
    const retAddr = (s.eip || '00400500').toLowerCase();
    const retOverwritten = retAddr === '080491a2' || retAddr === '80491a2';
    const overflowValid = s.debugDetected === false;
    const exploitSuccess = s.isAdmin === true;
    return bufferSizeValid && payloadLengthValid && retOverwritten && overflowValid && exploitSuccess;
  },
  hint: "No canary here. The return address is the first control target after the buffer and saved EBP; set the payload length to the exact offset of the return address and point it at the win function.",
  tutorPersona: "Mudge/Rain Forest Puppy: Control flow is consensus reality. The CPU believes RET points to legitimate code. You are about to shatter that belief. History: 1988 - Morris Worm exploits fingerd buffer overflow, first internet worm, infects 6000+ machines (10% of internet). Uses gets() overflow to inject shellcode. Robert Morris convicted under CFAA. Wakeup call for security community. 1996 - Aleph One 'Smashing The Stack For Fun And Profit' (Phrack 49) systematizes stack overflow exploitation. Explains x86 stack frame structure, shellcode injection, return address overwrite. Becomes foundational text. Defines modern binary exploitation pedagogy. 1998-2000 - Bugtraq era: Rain Forest Puppy, Mudge, L0pht Heavy Industries document hundreds of stack overflows. Microsoft IIS, Netscape, Apache, Sendmail all vulnerable. SANS Top 20 list dominated by stack issues. Defense begins: StackGuard (1998), Libsafe (2000). Stack Frame Anatomy (x86 32-bit): Function call sequence: PUSH arguments (right-to-left for cdecl), CALL target (pushes return address EIP+5 to stack), PUSH EBP (save caller's frame pointer), MOV EBP, ESP (establish new frame pointer), SUB ESP, N (allocate N bytes for locals). Stack layout from HIGH to LOW addresses: [Caller's Stack] → [Arguments] → [SAVED_RET_ADDR (4 bytes, offset +76 in this challenge)] → [SAVED_EBP (4 bytes, offset +72)] → [Local Variables, 72-byte buffer starts at EBP-72] → [ESP, current stack pointer]. Function epilogue: LEAVE instruction = MOV ESP, EBP (collapse locals) + POP EBP (restore caller's frame pointer). RET instruction = POP EIP (load saved return address into instruction pointer) + JMP EIP (continue execution). Exploitation: Vulnerable code: char buffer[72]; gets(buffer); // NO BOUNDS CHECKING. Attacker payload: 'A'x72 (fill buffer) + 'BBBB' (overwrite saved EBP with junk) + '\\xA2\\x91\\x04\\x08' (overwrite saved RET with win function address in little-endian). When vulnerable_function() executes RET, CPU: Reads 4 bytes from [ESP] (now contains 0x080491A2 due to overflow), Pops value into EIP register, Execution jumps to 0x080491A2 (win function), Game over - attacker controls instruction pointer. Little-Endian Encoding: x86 is little-endian (LSB first). Address 0x080491A2 stored as bytes: [0xA2][0x91][0x04][0x08]. In C string: '\\xA2\\x91\\x04\\x08'. In Python: struct.pack('<I', 0x080491A2). Why 76 bytes total: 72-byte buffer fills EBP-72 to EBP-1 (offsets 0-71). Saved EBP occupies EBP+0 to EBP+3 (offsets 72-75). Saved RET occupies EBP+4 to EBP+7 (offsets 76-79). PAYLOAD_LENGTH is the 76-byte offset from the start of the buffer to saved RET (72-byte buffer plus 4-byte saved EBP); the 4-byte override of saved RET at offsets 76-79 is supplied separately in RETURN_ADDR. Real Exploits Using This Technique: CVE-2001-0144 (Apache Chunked-Encoding): Apache 1.3.x mod_mime overflow. Crafted Content-Type header overflows 1024-byte buffer, overwrites return address, executes shellcode. Code Red worm (2001) uses similar technique against IIS. Affected 350,000+ servers. CVE-2003-0352 (OpenSSH Buffer Overflow): OpenSSH 2.3.1-3.6.1 buffer management error in packet processing. Attacker sends crafted SSH2_MSG_USERAUTH_INFO_RESPONSE, overflows response buffer, overwrites saved return address with shellcode address. Remote root compromise. Disclosed by RAZOR team. CVE-2004-0492 (Apache mod_ssl): SSL handshake overflow in format string handler. Payload overflows stack buffer during ClientHello processing, overwrites EIP, redirects to shellcode in heap. Slapper worm (2002) exploited earlier mod_ssl flaw using same return address overwrite pattern. CVE-2009-0658 (Adobe Reader): a crafted PDF with a malicious JBIG2 stream triggers memory corruption in the image decoder; widely exploited for code execution. Modern Defenses (Why This Level Is Nostalgia): Stack Canaries (GCC -fstack-protector, default since 2005): Random value placed between locals and saved EBP. Checked on function return. Overflow detected before RET executes. Level 31 taught canary bypass. DEP/NX (Windows DEP, Linux NX bit, mandatory since Windows XP SP2/Linux 2.6.8): Marks stack non-executable. Shellcode injection fails. Attacker must use return-to-libc or ROP (Level 37). ASLR (Windows Vista 2007, Linux 2.6.12 2005): Randomizes stack/heap/library addresses. Fixed address 0x080491A2 only works if ASLR disabled or leaked. Levels 28-30 taught ASLR bypass. CFI (Control Flow Integrity, Clang CFI, Windows CFG): Validates function return targets against whitelist. Arbitrary EIP values rejected. Requires advanced ROP or data-only attacks. This level simulates late 1990s CTF challenge: No protections. Fixed addresses. Pure return address overwrite. Calculate offset. Overwrite RET. Redirect EIP. Win. Educational foundation for understanding why modern defenses exist and how to bypass them systematically. Tools For This Level: Memory Scanner: Set BUFFER_SIZE=72 (sortValue1), PAYLOAD_LENGTH=76 (sortValue2), RETURN_ADDR=080491a2 (eip, hex string), watch EXPLOIT_SUCCESS flip to true. Hex Editor / payload field: craft the raw payload: 72 bytes of 0x41 ('A') + 4 bytes EBP (0xBFFFE000 or junk 0x42424242) + 4 bytes RET (0x080491A2 little-endian: A2 91 04 08). Exploit Workshop Debugger: Visualize stack layout, watch ESP, EBP, EIP registers, step through LEAVE and RET instructions, observe EIP transition from legitimate address to attacker-controlled 0x080491A2. C_Solver (SystemMonitor): Provides five-stage solution sequence with exact decimal/hex values for all memory variables. The Observer Watches: Nisargadatta Maharaj taught: 'You are not the doer. You are the witness.' The CPU is not the doer. It witnesses instructions. EIP is the witness pointer. You are about to redirect the witness to observe a different reality. When RET executes, the CPU trusts the stack. Trust is the vulnerability. Overflow is the exploit. EIP is the prize. Welcome to 1996. Welcome to the beginning of everything.",
  memoryLayout: [
    { key: 'sortValue1', label: 'BUFFER_SIZE', type: 'int', offset: 0x0 },
    { key: 'sortValue2', label: 'PAYLOAD_LENGTH', type: 'int', offset: 0x4 },
    { key: 'health', label: 'SAVED_EBP', type: 'int', offset: 0x48 },
    { key: 'eip', label: 'RETURN_ADDR', type: 'pointer', offset: 0x4C },
    { key: 'debugDetected', label: 'OVERFLOW_VALID', type: 'bool', offset: 0x800 },
    { key: 'isAdmin', label: 'EXPLOIT_SUCCESS', type: 'bool', offset: 0x30 }
  ],
  initialState: { 
    sortValue1: 0,
    sortValue2: 0,
    health: 0xBFFFE000,
    eip: '00400500',
    debugDetected: true,
    isAdmin: false
  },
  update: (s) => {
    const bufferSize = s.sortValue1 || 0;
    const payloadLen = s.sortValue2 || 0;
    const retAddr = (s.eip || '00400500').toLowerCase();
    
    const bufferValid = bufferSize === 72;
    const payloadValid = payloadLen === 76;
    const retOverwritten = retAddr === '080491a2' || retAddr === '80491a2';
    
    if (bufferValid && payloadValid) {
      const updates: any = { debugDetected: false };
      
      if (retOverwritten) {
        updates.isAdmin = true;
      }
      
      return updates;
    }
    
    if (payloadLen > 0 && payloadLen < 76) {
      return {
        debugDetected: true,
        isAdmin: false
      };
    }
    
    return {};
  },
  platforms: [{ id: 'p1', x: 0, y: 280, width: 800, height: 40, type: 'static' }]
};
