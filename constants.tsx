
import { CodexEntry } from './types';

export const SYSTEM_BASE_ADDR = "0x7FFD00";

// Exported memory map for components that require static address lookups
export const MEMORY_ADDRESS_MAP = [
  { address: "0x0040000", label: "Health", type: "int", key: "health" },
  { address: "0x0040004", label: "Ammo", type: "int", key: "ammo" },
  { address: "0x0040008", label: "PosX", type: "float", key: "playerX" },
  { address: "0x004000C", label: "isAdmin", type: "bool", key: "isAdmin" },
  { address: "0x0040010", label: "Compliance", type: "float", key: "compliance" },
];

// REINFORCEMENT LEARNING DATABASE
export const CODEX_ENTRIES: CodexEntry[] = [
    {
        id: 'mem_basics',
        title: "The Nature of Memory",
        category: "MEM",
        requiredLevel: 2,
        content: "Memory is not a solid storage unit; it is a fluid grid of voltage states. When you change 'Health' from 10 to 100, you are not healing a wound; you are rearranging electrons at a specific offset. The 'Address' is simply the coordinate of that arrangement."
    },
    {
        id: 'pointers',
        title: "The Pointer Paradox",
        category: "MEM",
        requiredLevel: 3,
        content: "A Pointer is a signpost, not the destination. Dynamic Memory Allocation (ASLR, Heap) means the destination moves every time the universe reboots. The Pointer is the only constant. To control the chaos, you must hold the signpost, not the building."
    },
    {
        id: 'binary_logic',
        title: "The Illusion of Choice",
        category: "ASM",
        requiredLevel: 4,
        content: "A locked door in the Matrix is not a physical barrier. It is a 'JZ' (Jump Zero) instruction. It checks a single bit: 0 or 1. If you flip the bit, the wall dissolves. Authority is just a boolean variable."
    },
    {
        id: 'nop_sled',
        title: "The Art of Doing Nothing",
        category: "ASM",
        requiredLevel: 6,
        content: "0x90 (NOP) tells the processor to 'No Operation'. By replacing a security check with NOPs, you don't fight the guard; you make the guard vanish. The CPU simply slides past the check as if it never existed."
    },
    {
        id: 'stack_frame',
        title: "The Stack: A Tower of Time",
        category: "MEM",
        requiredLevel: 9,
        content: "The Stack records the history of execution. It grows downwards. When a function calls another, it pushes a 'Return Address' onto the stack so it knows where to go back. If you overwrite this address, you rewrite history."
    },
    {
        id: 'heap_mgmt',
        title: "The Heap: Chaos Theory",
        category: "MEM",
        requiredLevel: 10,
        content: "Unlike the Stack, the Heap is unstructured. Objects are allocated and freed in any order. Use-After-Free bugs occur when the system forgets an object is dead, allowing a new 'soul' (data) to inhabit the old body (address)."
    },
    {
        id: 'xor_cipher',
        title: "XOR: The Perfect Mirror",
        category: "ASM",
        requiredLevel: 12,
        content: "XOR is the only reversible logic gate. A ^ B = C, and C ^ B = A. If you XOR a secret with itself (A ^ A), it becomes Zero. This property makes it the foundation of both encryption and erasure."
    },
    {
        id: 'trampoline',
        title: "The Trampoline Jump",
        category: "ASM",
        requiredLevel: 18,
        content: "When space is tight, you cannot build a castle. But you can build a bridge. A Trampoline is a small jump instruction that redirects traffic to a 'Code Cave' (Empty Memory) where you have unlimited space to work."
    },
    {
        id: 'aslr',
        title: "ASLR: The Shifting Sands",
        category: "MEM",
        requiredLevel: 28,
        content: "Address Space Layout Randomization ensures the map changes every time. You cannot memorize coordinates. You must learn relative navigation. Find a leak (Info Leak) to determine the offset, then calculate the absolute truth."
    },
    {
        id: 'rop_chain',
        title: "Return Oriented Programming",
        category: "ASM",
        requiredLevel: 34,
        content: "When they take away your ability to write (NX Bit), you must speak using their words. ROP uses 'Gadgets'—tiny snippets of existing code ending in RET. You chain these snippets together to form sentences they never intended to speak."
    },
    {
        id: 'ring0',
        title: "Ring 0: The Core",
        category: "KER",
        requiredLevel: 44,
        content: "User Mode (Ring 3) is a simulation. Kernel Mode (Ring 0) is the hardware reality. There are no protections in Ring 0. If you corrupt the kernel, the simulation ends. You become the hardware."
    },
    // MEMORY LOOT ENTRIES - Hidden in unused memory
    {
        id: 'loot_phrack',
        title: "Phrack Magazine Archive",
        category: "MEM",
        requiredLevel: 1,
        content: "Phrack Magazine (1985-present) was the voice of the underground. Issue 49, Article 14: 'Smashing The Stack For Fun And Profit' by Aleph One changed exploit development forever. The knowledge was free, the impact was immeasurable."
    },
    {
        id: 'loot_cuckoo',
        title: "The Cuckoo's Egg",
        category: "NET",
        requiredLevel: 1,
        content: "In 1986, astronomer Cliff Stoll discovered a 75-cent accounting error that led to catching a KGB hacker. His patience and attention to detail became the foundation of modern intrusion detection. Sometimes the smallest anomaly reveals the largest breach."
    },
    {
        id: 'loot_morris',
        title: "The Morris Worm",
        category: "NET",
        requiredLevel: 1,
        content: "November 2, 1988: Robert Tappan Morris released the first internet worm. It exploited finger daemon, sendmail, and weak passwords. 6,000 machines crashed (10% of the internet). He didn't intend destruction, but proved that networked systems are fragile ecosystems."
    },
    {
        id: 'loot_bluebox',
        title: "The Blue Box Chronicles",
        category: "NET",
        requiredLevel: 1,
        content: "1960s-1971: a toy whistle from Cap'n Crunch cereal happened to sound at 2600 Hz, the Bell System's in-band idle/supervision tone. Los Angeles phreaks (including Sid Bernay) noticed the trick; John Draper learned of it through Denny Teresi in 1969 and built blue boxes with MF tones. Esquire's October 1971 article 'Secrets of the Little Blue Box' made Draper famous; Steve Jobs and Steve Wozniak sold blue boxes before Apple. Phreaking was a precursor to hacking - exploiting systems by understanding their language."
    },
    {
        id: 'loot_jargon',
        title: "The Jargon File",
        category: "MEM",
        requiredLevel: 1,
        content: "Started at MIT in 1975, the Jargon File documented hacker culture's vocabulary. It wasn't just slang - it was philosophy. Terms like 'hack', 'kludge', and 'wizard' carried deep meaning about elegance, craftsmanship, and the joy of mastery."
    },
    {
        id: 'loot_l0pht',
        title: "L0pht Heavy Industries",
        category: "ASM",
        requiredLevel: 1,
        content: "1992-2000: Seven hackers in a Boston loft changed security. They testified to Congress (1998) that they could take down the internet in 30 minutes. L0phtCrack, AntiSniff, and their research forced vendors to take security seriously. The underground became the vanguard."
    },
    {
        id: 'loot_def_con',
        title: "DEF CON Origins",
        category: "NET",
        requiredLevel: 1,
        content: "June 1993: The Dark Tangent organized DEF CON 1 at the Sands Hotel, Las Vegas. 100 hackers. No rules. Total chaos. It became the world's largest hacker convention. What happens in Vegas... gets documented in conference proceedings."
    },
    {
        id: 'loot_2600',
        title: "2600: The Hacker Quarterly",
        category: "NET",
        requiredLevel: 1,
        content: "1984: Eric Corley (Emmanuel Goldstein) and David Ruderman co-founded 2600: The Hacker Quarterly in Long Island, New York. Ruderman supplied the name from the 2600 Hz tone. The magazine became a forum for hacker and phreak culture; the meetings still happen, first Friday of every month. 'Information wants to be free' is Stewart Brand's 1984 line, not a 2600 editorial slogan."
    }
];

// Memory Loot Map - Associates memory addresses with codex entry IDs
export const MEMORY_LOOT_MAP: Record<number, string> = {
    0xFA: 'loot_phrack',      // Address 250
    0xFB: 'loot_cuckoo',      // Address 251
    0xFC: 'loot_morris',      // Address 252
    0xFD: 'loot_bluebox',     // Address 253
    0xFE: 'loot_jargon',      // Address 254
    0xF5: 'loot_l0pht',       // Address 245
    0xF6: 'loot_def_con',     // Address 246
    0xF7: 'loot_2600',        // Address 247
};
