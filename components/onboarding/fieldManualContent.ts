export interface ManualEntry {
  term: string;
  body: string;
}

export const MANUAL_TOOLS: ManualEntry[] = [
  { term: 'SCANNER — Memory Scanner', body: 'Find a value in memory by scanning for it (Exact, Increased, Decreased or Changed; integer, float or boolean), changing it in the game, and scanning again until only a few addresses are left. Add an address to the cheat table and edit it to patch the game.' },
  { term: 'HEX — Hex Editor', body: 'Shows memory as raw bytes. Edit bytes directly, or read and write them as typed values such as Float32 and Boolean.' },
  { term: 'MONITOR — System Monitor', body: 'Watches the running program. Tabs cover an overview, the memory map, structs, open handles, network, the watchdog and a solver. Later levels add stack-frame and exploit diagrams here.' },
  { term: 'DEBUG/ASM — Exploit Workshop', body: 'Shows the stack layout (return address, offsets), x86 disassembly and a gadget database. Type a payload and watch where its bytes land.' },
  { term: 'SCRIPTING — Script Terminal', body: 'Runs commands: write("key", value) patches a field by name, freeze("key", value) holds it, scan(value) and aobscan("pattern") search memory, nop() toggles a NOP patch and print("msg") logs.' },
  { term: 'FUZZER — Chaos Engine', body: 'Throws mutated inputs at the program and counts unique crashes and coverage. Tune the mutation strategy and rate to explore more of the program.' },
  { term: 'TUTOR', body: 'Ask questions or ask for a hint; each hint you request is more direct than the last. The History tab gives the real background, and the Debrief explains why a finished level\u2019s hack worked.' },
  { term: 'ESP (header toggle)', body: 'X-ray view for the game: draws tethers to hazards and shows the code behind things near you. Not the same as the ESP stack-pointer register.' },
  { term: 'Pulsing tab with a green dot', body: 'The tool the current mission expects, when it isn\u2019t the one you have open. Accepting a briefing opens that tool for you.' },
  { term: 'Sidebar', body: 'Shows the current objective, the memory targets for this level, the stack frame and a learning module.' },
];

export const MANUAL_SYSTEMS: ManualEntry[] = [
  { term: 'Mission briefing', body: 'Each level opens with a briefing: the target, the tool it expects and the history behind it. Accepting it opens that tool.' },
  { term: 'Archives', body: 'The ARCHIVES button opens archived binaries to crack (each puzzle names the RAM flag to patch, and can open the Hex Editor on the archive bank) and the Zine Library of real articles and documents.' },
  { term: 'Archive trace', body: 'Every second the Archive is open adds a trace point. Past 60 the Archive closes and an Agent interdiction starts. While it is closed the trace cools by half a point per second. After you have survived an interdiction, the Archive stops tracing you.' },
  { term: 'Agent interdiction', body: 'An Agent locks on. The emergency analog line is the way out, and it leads to the Phreaking Lab.' },
  { term: 'Watchdog heat', body: 'Heat (0\u2013100%) is how closely the phone company\u2019s watchdog is watching you. Specific risky actions raise it: wardialing exchanges, calling monitored lines, big BBS downloads, sysop break-ins, emergency and high-value calls. It never cools down on its own; only specific actions lower or clear it. Some jobs need it low, and Project 2112 needs it at 0%.' },
  { term: 'X.25 heat freeze', body: 'While you are in an X.25 (PAD) session, watchdog heat is frozen.' },
  { term: 'Network attention', body: 'A separate meter: how interested government probes are in you. It drops by 1 point for every 10 real minutes since the last probe.' },
  { term: 'Sysop heat', body: 'Each BBS counts suspicious events on its own board. It sets the sysop\u2019s mood, and enough of it gets you banned from that board. It is separate from watchdog heat.' },
  { term: 'Payphone / analog line', body: 'After the first interdiction (or from Act II), the PAYPHONE / ANALOG LINE button in the header opens the Phreaking Lab whenever you want.' },
  { term: 'Phreaking Lab', body: 'A field-service bench for the 1970s\u201380s phone network: beige, silver, blue and red boxes, a wardialer and a line analyzer. Field objectives on the left track your progress.' },
  { term: 'BBS and PAD sessions', body: 'Dial a board to log in. Bracketed hotkeys move you around; the file area holds downloads and the message areas hold threads. PAD sessions connect to X.25 hosts by NUA.' },
  { term: 'IRC', body: 'A floating chat window. Channels carry tips and contacts, and document links open in the Archive. Drag it by its title bar or minimise it.' },
  { term: 'Saving', body: 'The game saves automatically in this browser. Only one tab owns the save; any other tab is read-only until reloaded. RESET SAVE asks twice (CONFIRM RESET?) before it wipes progress. It does not reset this tour or the tips.' },
];

export const MANUAL_GLOSSARY: ManualEntry[] = [
  { term: '2600 Hz', body: 'The tone that told old long-distance trunks a line was idle. Sending it let phreakers seize the trunk.' },
  { term: 'AOB scan', body: 'Array-of-bytes scan: searching memory for a byte pattern instead of a single value.' },
  { term: 'ASLR', body: 'Address Space Layout Randomisation: code and data load at random addresses, so an attacker must leak an address first.' },
  { term: 'Baud', body: 'Symbols per second on a modem line. A 300-baud board really does print slowly.' },
  { term: 'BBS', body: 'Bulletin Board System: a computer you dial into by modem to read messages and trade files.' },
  { term: 'Beige box', body: 'A lineman\u2019s handset clipped onto a phone line to listen or dial from it.' },
  { term: 'Blue box', body: 'Generates 2600 Hz and MF tones to control long-distance trunks directly.' },
  { term: 'Canary (stack canary)', body: 'A secret value placed before the return address. If an overflow changes it, the program aborts before returning.' },
  { term: 'EIP', body: 'The x86 instruction pointer: the address of the next instruction to run. Overwriting a saved return address controls where EIP goes.' },
  { term: 'ESP (register)', body: 'The x86 stack pointer: the address of the top of the stack. Not the ESP header toggle.' },
  { term: 'Format string bug', body: 'Passing user input as printf\u2019s format string lets %x read memory and %n write to it.' },
  { term: 'Freeze', body: 'Rewriting a value constantly so the program can\u2019t change it.' },
  { term: 'Fuzzing', body: 'Feeding a program large numbers of malformed inputs to find crashes.' },
  { term: 'Gadget', body: 'A short run of existing instructions ending in RET, reused in a ROP chain.' },
  { term: 'GOT / PLT', body: 'Tables a dynamically linked program uses to find library functions. Overwriting a GOT entry redirects a call.' },
  { term: 'Hex', body: 'Base-16 notation. Two hex digits make one byte (00\u2013FF).' },
  { term: 'Little-endian', body: 'x86 stores the lowest byte of a number first, so 0x12345678 sits in memory as 78 56 34 12.' },
  { term: 'MF', body: 'Multi-frequency: the tone pairs trunks used to send digits between exchanges.' },
  { term: 'NOP', body: 'No-operation instruction (0x90 on x86). Patching code with NOPs disables it.' },
  { term: 'NUA', body: 'Network User Address: the X.25 equivalent of a phone number.' },
  { term: 'NX / DEP', body: 'Marks the stack and heap non-executable so injected shellcode can\u2019t run there.' },
  { term: 'Offset', body: 'A distance in bytes from a base address, such as from a buffer to the return address.' },
  { term: 'PAD / X.25', body: 'X.25 was a packet-switched data network; a PAD is the gateway you dial to reach it.' },
  { term: 'Red box', body: 'Plays the tones a payphone makes when coins drop, to fake payment.' },
  { term: 'ROP', body: 'Return-Oriented Programming: chaining gadgets already in memory to run code without injecting any.' },
  { term: 'Shellcode', body: 'A small machine-code payload, historically one that opens a shell.' },
  { term: 'Silver box', body: 'Adds the four extra DTMF tones (A\u2013D) that ordinary keypads lack.' },
  { term: 'Syscall', body: 'A request from a program to the operating-system kernel, such as execve to start a program.' },
  { term: 'Sysop', body: 'The system operator who runs a BBS.' },
  { term: 'Wardialer', body: 'Dials a range of numbers and logs which ones answer with a modem or tone.' },
  { term: 'XOR', body: 'Bitwise exclusive-or. Applying the same XOR key twice restores the original, so it is used for simple encoding.' },
];
