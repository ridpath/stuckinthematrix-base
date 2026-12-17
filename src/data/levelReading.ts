export interface LevelArticleRef {
  articleId: string;
  docId: string;
  issue: number;
  title: string;
  author: string;
}

export interface LevelReading {
  /** Related reading shown in the pre-completion History & Why panel. */
  history: LevelArticleRef[];
  /** Related reading shown in the post-completion Debrief / Codex. */
  debrief: LevelArticleRef[];
}

/**
 * Curated level → Phrack article links. Every id resolves in the generated
 * 1,057-article index and opens the article's own line range in the Archive.
 */
export const LEVEL_READING: Record<number, LevelReading> = {
  1: {
    history: [{"articleId":"phrack-63-12","docId":"phrack-63","issue":63,"title":"Process Dump and Binary Reconstruction","author":"ilo"}],
    debrief: [{"articleId":"phrack-63-12","docId":"phrack-63","issue":63,"title":"Process Dump and Binary Reconstruction","author":"ilo"}, {"articleId":"phrack-56-14","docId":"phrack-56","issue":56,"title":"Exploiting Non-adjacent Memory Spaces","author":"twitch"}],
  },
  2: {
    history: [{"articleId":"phrack-67-11","docId":"phrack-67","issue":67,"title":"Exploiting Memory Corruptions in Fortran Programs Under Unix/VMS","author":"Magma"}],
    debrief: [{"articleId":"phrack-56-14","docId":"phrack-56","issue":56,"title":"Exploiting Non-adjacent Memory Spaces","author":"twitch"}],
  },
  3: {
    history: [{"articleId":"phrack-55-08","docId":"phrack-55","issue":55,"title":"Frame Pointer Overwriting","author":"klog"}],
    debrief: [{"articleId":"phrack-63-14","docId":"phrack-63","issue":63,"title":"Shifting the Stack Pointer","author":"andrewg"}],
  },
  4: {
    history: [{"articleId":"phrack-36-05","docId":"phrack-36","issue":36,"title":"*ELITE* Access","author":"Lord Digital & Dead Lord"}],
    debrief: [{"articleId":"phrack-63-19","docId":"phrack-63","issue":63,"title":"Breaking Through a Firewall","author":"kotkrye"}],
  },
  5: {
    history: [{"articleId":"phrack-20-08","docId":"phrack-20","issue":20,"title":"Social Engineering","author":"various"}],
    debrief: [{"articleId":"phrack-50-08","docId":"phrack-50","issue":50,"title":"Cracking NT Passwords","author":"Nihil"}],
  },
  6: {
    history: [{"articleId":"phrack-60-08","docId":"phrack-60","issue":60,"title":"Static Kernel Patching","author":"jbtzhm"}],
    debrief: [{"articleId":"phrack-58-07","docId":"phrack-58","issue":58,"title":"Linux on-the-fly kernel patching without LKM","author":"devik & sd"}],
  },
  7: {
    history: [{"articleId":"phrack-70-09","docId":"phrack-70","issue":70,"title":"Exploiting Logic Bugs in JavaScript JIT Engines","author":"saelo"}],
    debrief: [{"articleId":"phrack-51-09","docId":"phrack-51","issue":51,"title":"Bypassing Integrity Checking Systems","author":"halflife"}],
  },
  8: {
    history: [{"articleId":"phrack-57-08","docId":"phrack-57","issue":57,"title":"Vudo malloc tricks","author":"MaXX"}],
    debrief: [{"articleId":"phrack-66-06","docId":"phrack-66","issue":66,"title":"Exploiting DLmalloc frees in 2009","author":"huku"}],
  },
  9: {
    history: [{"articleId":"phrack-63-14","docId":"phrack-63","issue":63,"title":"Shifting the Stack Pointer","author":"andrewg"}],
    debrief: [{"articleId":"phrack-55-08","docId":"phrack-55","issue":55,"title":"Frame Pointer Overwriting","author":"klog"}],
  },
  10: {
    history: [{"articleId":"phrack-63-05","docId":"phrack-63","issue":63,"title":"OSX heap exploitation techniques","author":"Nemo"}],
    debrief: [{"articleId":"phrack-66-08","docId":"phrack-66","issue":66,"title":"Exploiting UMA : FreeBSD kernel heap exploits","author":"argp and karl"}],
  },
  11: {
    history: [{"articleId":"phrack-42-04","docId":"phrack-42","issue":42,"title":"Packet Switched Network Security","author":"Chris Goggans"}],
    debrief: [{"articleId":"phrack-52-16","docId":"phrack-52","issue":52,"title":"Piercing Firewalls","author":"bishnu"}],
  },
  12: {
    history: [{"articleId":"phrack-11-05","docId":"phrack-11","issue":11,"title":"Simple Data Encryption or Digital Electronics 101","author":"The Leftist"}],
    debrief: [{"articleId":"phrack-51-13","docId":"phrack-51","issue":51,"title":"Monoalphabetic cipher cryptanalysis","author":"mythrandir"}],
  },
  13: {
    history: [{"articleId":"phrack-61-12","docId":"phrack-61","issue":61,"title":"Fun with the Spanning Tree Protocol","author":"Vladislav V. Myasnyankin & Oleg K. Artemjev"}],
    debrief: [{"articleId":"phrack-53-05","docId":"phrack-53","issue":53,"title":"An Overview of Internet Routing","author":"krnl"}],
  },
  14: {
    history: [{"articleId":"phrack-51-09","docId":"phrack-51","issue":51,"title":"Bypassing Integrity Checking Systems","author":"halflife"}],
    debrief: [{"articleId":"phrack-63-11","docId":"phrack-63","issue":63,"title":"Advanced antiforensics : SELF","author":"ripe & pluf"}],
  },
  15: {
    history: [{"articleId":"phrack-59-10","docId":"phrack-59","issue":59,"title":"Execution path analysis: finding kernel based rootkits","author":"Jan K. Rutkowski"}],
    debrief: [{"articleId":"phrack-73-23","docId":"phrack-73","issue":73,"title":"Disassembly, Flux, and Runtime Hijinks","author":"0xf00sec"}],
  },
  16: {
    history: [{"articleId":"phrack-58-07","docId":"phrack-58","issue":58,"title":"Linux on-the-fly kernel patching without LKM","author":"devik & sd"}],
    debrief: [{"articleId":"phrack-60-08","docId":"phrack-60","issue":60,"title":"Static Kernel Patching","author":"jbtzhm"}],
  },
  17: {
    history: [{"articleId":"phrack-58-08","docId":"phrack-58","issue":58,"title":"Linux x86 kernel function hooking emulation","author":"mayhem"}],
    debrief: [{"articleId":"phrack-65-04","docId":"phrack-65","issue":65,"title":"Stealth Hooking: another way to subvert the Windows kernel","author":"Mxatone and IvanLeFou"}],
  },
  18: {
    history: [{"articleId":"phrack-59-12","docId":"phrack-59","issue":59,"title":"Building ptrace injecting shellcodes","author":"anonymous author"}],
    debrief: [{"articleId":"phrack-61-09","docId":"phrack-61","issue":61,"title":"Polymorphic Shellcode Engine","author":"CLET team"}],
  },
  19: {
    history: [{"articleId":"phrack-73-23","docId":"phrack-73","issue":73,"title":"Disassembly, Flux, and Runtime Hijinks","author":"0xf00sec"}],
    debrief: [{"articleId":"phrack-65-10","docId":"phrack-65","issue":65,"title":"phook - The PEB Hooker","author":"Shearer and Dreg"}],
  },
  20: {
    history: [{"articleId":"phrack-65-08","docId":"phrack-65","issue":65,"title":"Mystifying the debugger for ultimate stealthness","author":"halfdead"}],
    debrief: [{"articleId":"phrack-63-11","docId":"phrack-63","issue":63,"title":"Advanced antiforensics : SELF","author":"ripe & pluf"}],
  },
  21: {
    history: [{"articleId":"phrack-42-11","docId":"phrack-42","issue":42,"title":"Guide to Encryption","author":"The Racketeer"}],
    debrief: [{"articleId":"phrack-59-15","docId":"phrack-59","issue":59,"title":"CRYPTOGRAPHIC RANDOM NUMBER GENERATORS","author":"DrMungkee"}],
  },
  22: {
    history: [{"articleId":"phrack-50-08","docId":"phrack-50","issue":50,"title":"Cracking NT Passwords","author":"Nihil"}],
    debrief: [{"articleId":"phrack-57-16","docId":"phrack-57","issue":57,"title":"Cupass and the netuserchangepassword problem","author":"D.Holiday"}],
  },
  23: {
    history: [{"articleId":"phrack-68-08","docId":"phrack-68","issue":68,"title":"Practical cracking of white-box implementations","author":"sysk"}],
    debrief: [{"articleId":"phrack-63-16","docId":"phrack-63","issue":63,"title":"PowerPC Cracking on OSX with GDB","author":"curious"}],
  },
  24: {
    history: [{"articleId":"phrack-60-12","docId":"phrack-60","issue":60,"title":"Firewall Spotting with broken CRC","author":"Ed3f"}],
    debrief: [{"articleId":"phrack-66-15","docId":"phrack-66","issue":66,"title":"Linux Kernel Heap Tampering Detection","author":"Larry H"}],
  },
  25: {
    history: [{"articleId":"phrack-49-14","docId":"phrack-49","issue":49,"title":"Smashing The Stack For Fun And Profit","author":"Aleph1"}],
    debrief: [{"articleId":"phrack-67-13","docId":"phrack-67","issue":67,"title":"Scraps of notes on remote stack overflow exploitation","author":"pi3"}],
  },
  26: {
    history: [{"articleId":"phrack-65-08","docId":"phrack-65","issue":65,"title":"Mystifying the debugger for ultimate stealthness","author":"halfdead"}],
    debrief: [{"articleId":"phrack-63-09","docId":"phrack-63","issue":63,"title":"Embedded ELF Debugging","author":"ELFsh crew"}],
  },
  27: {
    history: [{"articleId":"phrack-52-06","docId":"phrack-52","issue":52,"title":"Hardening the Linux Kernel","author":"daemon9"}],
    debrief: [{"articleId":"phrack-59-09","docId":"phrack-59","issue":59,"title":"Bypassing PaX ASLR protection","author":"Tyler Durden"}, {"articleId":"phrack-65-08","docId":"phrack-65","issue":65,"title":"Mystifying the debugger for ultimate stealthness","author":"halfdead"}],
  },
  28: {
    history: [{"articleId":"phrack-59-09","docId":"phrack-59","issue":59,"title":"Bypassing PaX ASLR protection","author":"Tyler Durden"}],
    debrief: [{"articleId":"phrack-58-04","docId":"phrack-58","issue":58,"title":"Advanced return-into-lib(c) exploits (PaX case study)","author":"nergal"}],
  },
  29: {
    history: [{"articleId":"phrack-59-12","docId":"phrack-59","issue":59,"title":"Building ptrace injecting shellcodes","author":"anonymous author"}],
    debrief: [{"articleId":"phrack-73-17","docId":"phrack-73","issue":73,"title":"MOLE - A Binary Ninja Plugin for Static Taint Analysis","author":"Damian Pfammatter"}],
  },
  30: {
    history: [{"articleId":"phrack-59-09","docId":"phrack-59","issue":59,"title":"Bypassing PaX ASLR protection","author":"Tyler Durden"}],
    debrief: [{"articleId":"phrack-64-06","docId":"phrack-64","issue":64,"title":"Attacking the Core: Kernel Exploitation Notes","author":"twiz & sgrakkyu"}],
  },
  31: {
    history: [{"articleId":"phrack-56-05","docId":"phrack-56","issue":56,"title":"Bypassing StackGuard and StackShield","author":"Kil3r & Bulba"}],
    debrief: [{"articleId":"phrack-60-06","docId":"phrack-60","issue":60,"title":"Smashing The Kernel Stack For Fun And Profit","author":"noir"}],
  },
  32: {
    history: [{"articleId":"phrack-55-08","docId":"phrack-55","issue":55,"title":"Frame Pointer Overwriting","author":"klog"}],
    debrief: [{"articleId":"phrack-49-14","docId":"phrack-49","issue":49,"title":"Smashing The Stack For Fun And Profit","author":"Aleph1"}],
  },
  33: {
    history: [{"articleId":"phrack-49-14","docId":"phrack-49","issue":49,"title":"Smashing The Stack For Fun And Profit","author":"Aleph1"}],
    debrief: [{"articleId":"phrack-56-15","docId":"phrack-56","issue":56,"title":"Writing MIPS/Irix shellcode","author":"scut"}, {"articleId":"phrack-57-14","docId":"phrack-57","issue":57,"title":"Architecture spanning shellcode","author":"eugene"}],
  },
  34: {
    history: [{"articleId":"phrack-58-04","docId":"phrack-58","issue":58,"title":"Advanced return-into-lib(c) exploits (PaX case study)","author":"nergal"}],
    debrief: [{"articleId":"phrack-58-04","docId":"phrack-58","issue":58,"title":"Advanced return-into-lib(c) exploits (PaX case study)","author":"nergal"}, {"articleId":"phrack-71-07","docId":"phrack-71","issue":71,"title":"Bypassing CET & BTI With Functional Oriented Programming","author":"LMS"}],
  },
  35: {
    history: [{"articleId":"phrack-59-07","docId":"phrack-59","issue":59,"title":"Advances in format string exploitation","author":"riq & gera"}],
    debrief: [{"articleId":"phrack-67-09","docId":"phrack-67","issue":67,"title":"A Eulogy for Format Strings","author":"Captain Planet"}],
  },
  36: {
    history: [{"articleId":"phrack-56-05","docId":"phrack-56","issue":56,"title":"Bypassing StackGuard and StackShield","author":"Kil3r & Bulba"}],
    debrief: [{"articleId":"phrack-67-13","docId":"phrack-67","issue":67,"title":"Scraps of notes on remote stack overflow exploitation","author":"pi3"}],
  },
  37: {
    history: [{"articleId":"phrack-71-07","docId":"phrack-71","issue":71,"title":"Bypassing CET & BTI With Functional Oriented Programming","author":"LMS"}],
    debrief: [{"articleId":"phrack-58-04","docId":"phrack-58","issue":58,"title":"Advanced return-into-lib(c) exploits (PaX case study)","author":"nergal"}, {"articleId":"phrack-72-12","docId":"phrack-72","issue":72,"title":"Quantum ROP: ROP but cooler","author":"Yoav Shifman, Yahav Rahom"}],
  },
  38: {
    history: [{"articleId":"phrack-63-05","docId":"phrack-63","issue":63,"title":"OSX heap exploitation techniques","author":"Nemo"}],
    debrief: [{"articleId":"phrack-66-06","docId":"phrack-66","issue":66,"title":"Exploiting DLmalloc frees in 2009","author":"huku"}],
  },
  39: {
    history: [{"articleId":"phrack-66-10","docId":"phrack-66","issue":66,"title":"Malloc Des-Maleficarum","author":"blackngel"}],
    debrief: [{"articleId":"phrack-67-08","docId":"phrack-67","issue":67,"title":"The House Of Lore: Reloaded ptmalloc v2 & v3: Analysis & Corruption","author":"blackngel"}],
  },
  40: {
    history: [{"articleId":"phrack-60-09","docId":"phrack-60","issue":60,"title":"Big Loop Integer Protection","author":"Oded Horovitz"}],
    debrief: [{"articleId":"phrack-60-10","docId":"phrack-60","issue":60,"title":"Basic Integer Overflows","author":"blexim"}],
  },
  41: {
    history: [{"articleId":"phrack-59-07","docId":"phrack-59","issue":59,"title":"Advances in format string exploitation","author":"riq & gera"}],
    debrief: [{"articleId":"phrack-70-13","docId":"phrack-70","issue":70,"title":"Exploiting a Format String Bug in Solaris CDE","author":"Marco Ivaldi"}, {"articleId":"phrack-71-16","docId":"phrack-71","issue":71,"title":"Long Live Format Strings","author":"Mark Remarkable"}],
  },
  42: {
    history: [{"articleId":"phrack-72-12","docId":"phrack-72","issue":72,"title":"Quantum ROP: ROP but cooler","author":"Yoav Shifman, Yahav Rahom"}],
    debrief: [{"articleId":"phrack-63-14","docId":"phrack-63","issue":63,"title":"Shifting the Stack Pointer","author":"andrewg"}],
  },
  43: {
    history: [{"articleId":"phrack-56-07","docId":"phrack-56","issue":56,"title":"Shared Library Redirection via ELF PLT Infection","author":"Silvio"}],
    debrief: [{"articleId":"phrack-58-08","docId":"phrack-58","issue":58,"title":"Linux x86 kernel function hooking emulation","author":"mayhem"}],
  },
  44: {
    history: [{"articleId":"phrack-64-06","docId":"phrack-64","issue":64,"title":"Attacking the Core: Kernel Exploitation Notes","author":"twiz & sgrakkyu"}],
    debrief: [{"articleId":"phrack-58-06","docId":"phrack-58","issue":58,"title":"Advances in kernel hacking","author":"palmers"}],
  },
  45: {
    history: [{"articleId":"phrack-58-04","docId":"phrack-58","issue":58,"title":"Advanced return-into-lib(c) exploits (PaX case study)","author":"nergal"}],
    debrief: [{"articleId":"phrack-73-19","docId":"phrack-73","issue":73,"title":"A Journey Into Kernel Exploit Development in the LLM Era","author":"Juefei Pu, Yifan Wu, Kareem Shehada, Zhiyun Qian"}, {"articleId":"phrack-64-06","docId":"phrack-64","issue":64,"title":"Attacking the Core: Kernel Exploitation Notes","author":"twiz & sgrakkyu"}],
  },
};

export function articleRefLabel(ref: LevelArticleRef): string {
  return `Phrack #${ref.issue} · ${ref.title} — ${ref.author}`;
}

