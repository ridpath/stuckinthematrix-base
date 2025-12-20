
import { Level, CodexEntry } from './types';

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "The First Breach: Exact Value Scanning",
    description: "The Sentinels are patrolling. Your health is at 100. Find the address holding this value and change it to 9999 to survive the first wave.",
    requiredSkill: "Exact Value Search",
    objective: (state) => state.health >= 9000,
    hint: "Use the Scanner to find the value '100'. Take a small hit, then scan for the new value.",
    tutorPersona: "You are Morpheus. Guide the recruit through their first memory scan. Explain that health is stored as a 4-byte integer and they must find the address holding '100'.",
    memoryLayout: [{ key: 'health', label: 'HEALTH_VAL', type: 'int', offset: 0x10 }]
  },
  {
    id: 2,
    title: "Float Manipulation: The Ghost Walk",
    description: "A hard-coded barrier blocks the exit at X=600. Your coordinates are stored as floating-point numbers. Find your X-coordinate and 'teleport' past 600.",
    requiredSkill: "Float Scanning",
    objective: (state) => state.playerX > 600,
    hint: "Coordinates are often 'Float' types. Search for your current X position (visible in the debug overlay).",
    tutorPersona: "You are Morpheus. Explain that the physics of the Matrix are defined by floating-point precision. Show them how to track their X-coordinate as it changes.",
    memoryLayout: [{ key: 'playerX', label: 'COORD_X', type: 'float', offset: 0x44 }]
  },
  {
    id: 3,
    title: "Pointer Logic: Static vs Dynamic",
    description: "The Matrix re-randomizes addresses. Find the Static Base Pointer for 'Ammo' so your hack persists even after a memory shift.",
    requiredSkill: "Pointer Scanning & Offsets",
    objective: (state) => state.ammo > 500,
    hint: "A value that changes address on restart is dynamic. You need to find the green 'Static' address that points to it.",
    tutorPersona: "You are Morpheus. Teach them about the volatility of dynamic memory. Explain that static base pointers are the only truth in a shifting reality. They must find the green pointer and apply the offset 28.",
    memoryLayout: [
      { key: 'baseAddress', label: 'PTR_TO_PLAYER', type: 'pointer', offset: 0x0, isStatic: true },
      { key: 'ammo', label: 'AMMO_COUNT', type: 'int', offset: 28 }
    ]
  },
  {
    id: 4,
    title: "Logic Hijacking: The Admin Flag",
    description: "The system uses a boolean flag 'isAdmin' to control the security gate. Find the boolean address and flip it from 0 to 1.",
    requiredSkill: "Boolean Toggling",
    objective: (state) => state.isAdmin === true,
    hint: "Sometimes '0' means false and '1' means true. Look for a 1-byte value near the player structure.",
    tutorPersona: "You are Morpheus. Reveal that authority is just a bit in the machine. Guide them to find the isAdmin flag and rewrite it from false (0) to true (1).",
    memoryLayout: [{ key: 'isAdmin', label: 'ADMIN_FLAG', type: 'bool', offset: 0x30 }]
  }
];

export const SYSTEM_BASE_ADDR = "0x7FFD00";

// Exported memory map for components that require static address lookups
export const MEMORY_ADDRESS_MAP = [
  { address: "0x0040000", label: "Health", type: "int", key: "health" },
  { address: "0x0040004", label: "Ammo", type: "int", key: "ammo" },
  { address: "0x0040008", label: "PosX", type: "float", key: "playerX" },
  { address: "0x004000C", label: "isAdmin", type: "bool", key: "isAdmin" },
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
    }
];
