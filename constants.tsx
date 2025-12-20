
import { Level } from './types';

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "The First Breach: Exact Value Scanning",
    description: "The Sentinels are patrolling. Your health is at 100. Find the address holding this value and change it to 9999 to survive the first wave.",
    requiredSkill: "Exact Value Search",
    objective: (state) => state.health >= 9000,
    hint: "Use the Scanner to find the value '100'. Take a small hit, then scan for the new value.",
    // Fix: Added tutorPersona to satisfy the Level interface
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
    // Fix: Added tutorPersona to satisfy the Level interface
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
    // Fix: Added tutorPersona to satisfy the Level interface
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
    // Fix: Added tutorPersona to satisfy the Level interface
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
