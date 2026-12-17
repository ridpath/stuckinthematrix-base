/**
 * LENA151 EXECUTABLE LOADER
 * 
 * Simulates PE (Portable Executable) file structure for side quest integration.
 * This creates a realistic memory environment for reversing challenges without
 * requiring actual Windows executables to run in the browser.
 */

export interface PEHeader {
  imageBase: string;        // e.g., "0x00400000"
  entryPoint: string;        // e.g., "0x00401000" (OEP)
  sizeOfImage: number;       // Total size in memory
  fileAlignment: number;     // Usually 0x200 (512 bytes)
  sectionAlignment: number;  // Usually 0x1000 (4096 bytes)
  subsystem: 'WINDOWS_GUI' | 'WINDOWS_CUI' | 'NATIVE';
  characteristics: string[]; // ['EXECUTABLE_IMAGE', 'LARGE_ADDRESS_AWARE', etc.]
}

export interface PESection {
  name: string;              // e.g., ".text", ".data", ".rsrc"
  virtualAddress: string;    // RVA from imageBase
  virtualSize: number;       // Size in memory
  rawSize: number;           // Size on disk
  characteristics: string[]; // ['CODE', 'EXECUTE', 'READ'] or ['INITIALIZED_DATA', 'READ', 'WRITE']
  rawData: Uint8Array;       // Actual bytes (simulated)
}

export interface PEImport {
  dll: string;               // e.g., "KERNEL32.dll", "USER32.dll"
  functions: Array<{
    name: string;            // e.g., "MessageBoxA", "ExitProcess"
    ordinal?: number;        // Some functions use ordinal imports
    address: string;         // Where the IAT entry points (e.g., "0x00402000")
  }>;
}

export interface PEString {
  offset: string;            // Virtual address where string is located
  value: string;             // The actual string content
  // A string is described in one of two ways: where it sits (section and encoding), or what it is for (`type`, such as
  // 'registry_path' or 'error_message'). The executable factory builds both, so each is optional here.
  section?: string;          // Which section it's in (usually .data or .rdata)
  encoding?: 'ASCII' | 'UNICODE' | 'ascii' | 'unicode';
  type?: string;             // What the string is for, where that matters more than where it sits
}

export interface CrackPoint {
  // The applied-patch set is keyed by this id, so a point without one can never be recorded as patched.
  id?: string;               // Unique identifier for this crack point
  type: 'nag' | 'key' | 'time' | 'api' | 'jmp' | 'call' | 'cmp' | 'mov' | 'patch' | 'code' | 'data' | 'keygen';
  address: string;           // Virtual address of the instruction to patch
  section?: string;          // Which section (.text usually)
  originalBytes: string;     // Original hex bytes (e.g., "74 0A" for JE)
  patchBytes: string;        // What to patch to (e.g., "EB 0A" for JMP or "90 90" for NOP NOP)
  instruction?: string;      // Disassembly (e.g., "JE SHORT 0x40100C")
  description: string;       // "Nag screen conditional jump"
  hints: string[];           // Educational hints for the player
}

export interface LenaExecutable {
  // PE Header Information
  pe: PEHeader;
  
  // PE Sections (.text, .data, .rsrc, etc.)
  sections: PESection[];
  
  // Import Address Table
  imports: PEImport[];
  
  // String references (useful for cracking)
  strings: PEString[];
  
  // Crack points (what the player needs to patch)
  crackPoints: CrackPoint[];

  // A live map of address to byte for executables that unpack or self-modify at run time (the packer tutorials).
  // Absent for the flat executables, which is why it is optional.
  memory?: Map<number, number>;
  
  // Tutorial metadata
  lena: {
    tutorialNumber: number;
    title: string;
    difficulty: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
    techniques: string[];    // ["Conditional Jump Patching", "NOP Slide", etc.]
    solutionHints: string[]; // Progressive hints
  };
  
  // Current state (what's been patched)
  appliedPatches: Set<string>; // Set of crack point IDs that have been applied
}

/**
 * Helper function to convert hex string to Uint8Array
 */
function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/\s/g, '');
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substr(i, 2), 16);
  }
  return bytes;
}

/**
 * Helper function to convert Uint8Array to hex string
 */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join(' ')
    .toUpperCase();
}

/**
 * Parse a virtual address (handles different formats)
 */
export function parseVA(address: string): number {
  if (address.startsWith('0x')) {
    return parseInt(address.substring(2), 16);
  }
  return parseInt(address, 16);
}

/**
 * Format a number as hex address
 */
export function formatVA(address: number): string {
  return `0x${address.toString(16).padStart(8, '0').toUpperCase()}`;
}

/**
 * Calculate RVA (Relative Virtual Address) from VA
 */
function vaToRVA(va: string, imageBase: string): string {
  const vaNum = parseVA(va);
  const baseNum = parseVA(imageBase);
  return formatVA(vaNum - baseNum);
}

/**
 * Calculate VA from RVA
 */
function rvaToVA(rva: string, imageBase: string): string {
  const rvaNum = parseVA(rva);
  const baseNum = parseVA(imageBase);
  return formatVA(baseNum + rvaNum);
}

/**
 * Find which section contains a given virtual address
 */
function findSection(va: string, sections: PESection[], imageBase: string): PESection | null {
  const vaNum = parseVA(va);
  const baseNum = parseVA(imageBase);
  const rva = vaNum - baseNum;
  
  for (const section of sections) {
    const secStart = parseVA(section.virtualAddress);
    const secEnd = secStart + section.virtualSize;
    
    if (rva >= secStart && rva < secEnd) {
      return section;
    }
  }
  
  return null;
}

/**
 * Read bytes from a virtual address in the PE
 */
export function readMemory(
  executable: LenaExecutable,
  address: string,
  length: number
): Uint8Array | null {
  const section = findSection(address, executable.sections, executable.pe.imageBase);
  if (!section) return null;
  
  const vaNum = parseVA(address);
  const baseNum = parseVA(executable.pe.imageBase);
  const rva = vaNum - baseNum;
  const sectionStart = parseVA(section.virtualAddress);
  const offset = rva - sectionStart;
  
  if (offset < 0 || offset + length > section.rawData.length) {
    return null;
  }
  
  return section.rawData.slice(offset, offset + length);
}

/**
 * Write bytes to a virtual address in the PE (apply a patch)
 */
export function writeMemory(
  executable: LenaExecutable,
  address: string,
  bytes: Uint8Array
): boolean {
  const section = findSection(address, executable.sections, executable.pe.imageBase);
  if (!section) return false;
  
  const vaNum = parseVA(address);
  const baseNum = parseVA(executable.pe.imageBase);
  const rva = vaNum - baseNum;
  const sectionStart = parseVA(section.virtualAddress);
  const offset = rva - sectionStart;
  
  if (offset < 0 || offset + bytes.length > section.rawData.length) {
    return false;
  }
  
  // Apply the patch
  section.rawData.set(bytes, offset);
  return true;
}

/**
 * Apply a crack point (patch the executable)
 */
export function applyCrackPoint(
  executable: LenaExecutable,
  crackPointId: string
): boolean {
  const crackPoint = executable.crackPoints.find(cp => cp.id === crackPointId);
  if (!crackPoint) return false;
  
  const patchBytes = hexToBytes(crackPoint.patchBytes);
  const success = writeMemory(executable, crackPoint.address, patchBytes);
  
  if (success) {
    executable.appliedPatches.add(crackPointId);
  }
  
  return success;
}

/**
 * Check if a crack point has been applied
 */
export function isCrackPointApplied(
  executable: LenaExecutable,
  crackPointId: string
): boolean {
  return executable.appliedPatches.has(crackPointId);
}

/**
 * Get all crack points of a specific type
 */
export function getCrackPointsByType(
  executable: LenaExecutable,
  type: CrackPoint['type']
): CrackPoint[] {
  return executable.crackPoints.filter(cp => cp.type === type);
}

/**
 * Verify if the executable is "cracked" (all required patches applied)
 */
export function isExecutableCracked(
  executable: LenaExecutable,
  requiredCrackPoints: string[]
): boolean {
  return requiredCrackPoints.every(cpId => isCrackPointApplied(executable, cpId));
}

/**
 * Get disassembly at a specific address (simplified x86 disassembler)
 */
export function disassemble(
  executable: LenaExecutable,
  address: string,
  instructionCount: number = 10
): Array<{ address: string; bytes: string; instruction: string }> {
  const result = [];
  let currentAddress = parseVA(address);
  
  for (let i = 0; i < instructionCount; i++) {
    const bytes = readMemory(executable, formatVA(currentAddress), 15); // Max x86 instruction is 15 bytes
    if (!bytes) break;
    
    // Simplified disassembly (real implementation would use a proper disassembler)
    const { instruction, size } = decodeInstruction(bytes);
    
    result.push({
      address: formatVA(currentAddress),
      bytes: bytesToHex(bytes.slice(0, size)),
      instruction
    });
    
    currentAddress += size;
  }
  
  return result;
}

/**
 * Simplified x86 instruction decoder (handles common reversing patterns)
 */
function decodeInstruction(bytes: Uint8Array): { instruction: string; size: number } {
  const opcode = bytes[0];
  
  // Common single-byte opcodes
  if (opcode === 0x90) return { instruction: 'NOP', size: 1 };
  if (opcode === 0xC3) return { instruction: 'RET', size: 1 };
  if (opcode === 0xCC) return { instruction: 'INT3', size: 1 };
  
  // Conditional jumps (short)
  if (opcode >= 0x70 && opcode <= 0x7F) {
    const offset = bytes[1] as number;
    const displacement = offset > 127 ? offset - 256 : offset;
    const conditions = ['O', 'NO', 'B', 'NB', 'Z', 'NZ', 'BE', 'A', 'S', 'NS', 'P', 'NP', 'L', 'GE', 'LE', 'G'];
    return { 
      instruction: `J${conditions[opcode - 0x70]} SHORT ${displacement >= 0 ? '+' : ''}${displacement}`,
      size: 2
    };
  }
  
  // JMP short
  if (opcode === 0xEB) {
    const offset = bytes[1] as number;
    const displacement = offset > 127 ? offset - 256 : offset;
    return { instruction: `JMP SHORT ${displacement >= 0 ? '+' : ''}${displacement}`, size: 2 };
  }
  
  // CALL near relative
  if (opcode === 0xE8) {
    const offset = bytes[1] | (bytes[2] << 8) | (bytes[3] << 16) | (bytes[4] << 24);
    return { instruction: `CALL 0x${offset.toString(16)}`, size: 5 };
  }
  
  // PUSH imm8
  if (opcode === 0x6A) {
    return { instruction: `PUSH ${bytes[1]}`, size: 2 };
  }
  
  // MOV EAX, imm32
  if (opcode === 0xB8) {
    const imm = bytes[1] | (bytes[2] << 8) | (bytes[3] << 16) | (bytes[4] << 24);
    return { instruction: `MOV EAX, 0x${imm.toString(16)}`, size: 5 };
  }
  
  // XOR EAX, EAX (common zeroing)
  if (opcode === 0x31 && bytes[1] === 0xC0) {
    return { instruction: 'XOR EAX, EAX', size: 2 };
  }
  
  // CMP (various forms)
  if (opcode === 0x3B || opcode === 0x39 || opcode === 0x83) {
    return { instruction: `CMP [...]`, size: 2 }; // Simplified
  }
  
  // TEST
  if (opcode === 0x85) {
    return { instruction: 'TEST [...]', size: 2 };
  }
  
  // Default fallback
  return { instruction: `DB 0x${opcode.toString(16).padStart(2, '0')}`, size: 1 };
}

/**
 * Search for byte pattern in all sections
 */
export function searchBytes(
  executable: LenaExecutable,
  pattern: string
): Array<{ address: string; section: string }> {
  const results = [];
  const patternBytes = hexToBytes(pattern);
  
  for (const section of executable.sections) {
    // Simple byte search (could be optimized with KMP or Boyer-Moore)
    for (let i = 0; i <= section.rawData.length - patternBytes.length; i++) {
      let match = true;
      for (let j = 0; j < patternBytes.length; j++) {
        if (section.rawData[i + j] !== patternBytes[j]) {
          match = false;
          break;
        }
      }
      
      if (match) {
        const rva = parseVA(section.virtualAddress) + i;
        const va = parseVA(executable.pe.imageBase) + rva;
        results.push({
          address: formatVA(va),
          section: section.name
        });
      }
    }
  }
  
  return results;
}

/**
 * Search for ASCII string in all sections
 */
export function searchString(
  executable: LenaExecutable,
  searchText: string,
  caseSensitive: boolean = false
): Array<{ address: string; value: string; section: string }> {
  const results = [];
  const search = caseSensitive ? searchText : searchText.toLowerCase();
  
  for (const section of executable.sections) {
    // Look for ASCII strings
    let currentString = '';
    let stringStart = 0;
    
    for (let i = 0; i < section.rawData.length; i++) {
      const byte = section.rawData[i];
      
      if (byte >= 32 && byte <= 126) {
        // Printable ASCII
        if (currentString.length === 0) {
          stringStart = i;
        }
        currentString += String.fromCharCode(byte);
      } else if (byte === 0 && currentString.length > 3) {
        // Null terminator, check if we have a match
        const checkStr = caseSensitive ? currentString : currentString.toLowerCase();
        if (checkStr.includes(search)) {
          const rva = parseVA(section.virtualAddress) + stringStart;
          const va = parseVA(executable.pe.imageBase) + rva;
          results.push({
            address: formatVA(va),
            value: currentString,
            section: section.name
          });
        }
        currentString = '';
      } else {
        currentString = '';
      }
    }
  }
  
  return results;
}

/**
 * Create a snapshot of the current executable state (for undo/comparison)
 */
export function createSnapshot(executable: LenaExecutable): LenaExecutable {
  return {
    ...executable,
    sections: executable.sections.map(s => ({
      ...s,
      rawData: new Uint8Array(s.rawData) // Deep copy the data
    })),
    appliedPatches: new Set(executable.appliedPatches)
  };
}

/**
 * Restore executable from snapshot
 */
export function restoreSnapshot(
  executable: LenaExecutable,
  snapshot: LenaExecutable
): void {
  executable.sections.forEach((section, idx) => {
    section.rawData.set(snapshot.sections[idx].rawData);
  });
  executable.appliedPatches = new Set(snapshot.appliedPatches);
}

/**
 * Export executable state for game state persistence
 */
export function exportState(executable: LenaExecutable): any {
  return {
    appliedPatches: Array.from(executable.appliedPatches),
    modifiedSections: executable.sections.map(s => ({
      name: s.name,
      data: Array.from(s.rawData)
    }))
  };
}

/**
 * Import executable state from game state
 */
export function importState(executable: LenaExecutable, state: any): void {
  if (state.appliedPatches) {
    executable.appliedPatches = new Set(state.appliedPatches);
  }
  
  if (state.modifiedSections) {
    state.modifiedSections.forEach((modified: any) => {
      const section = executable.sections.find(s => s.name === modified.name);
      if (section && modified.data) {
        section.rawData = new Uint8Array(modified.data);
      }
    });
  }
}
